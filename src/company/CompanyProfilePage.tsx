import { Building2, Check, Circle, ExternalLink, Eye, Globe2, ImagePlus, LockKeyhole, ShieldCheck, X } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { activeAccount, type CompanyAccount } from '../auth/auth-store'
import { useUnsavedDraft } from '../workspace/unsaved-draft'
import {
  companyLogoMaxBytes, companyLogoTypes, companyProfileKey, companyProfileLimits, companySocialLinkLimit, companyVerificationRequestKey, companyVerificationRequirements,
  loadCompanyProfile, publicCompanyProfile, requestCompanyVerification, saveCompanyProfile, type CompanyProfile,
} from './company-profile'
import './company-profile.css'

const companySizes = ['1–10', '11–50', '51–200', '201–500', '501–1,000', '1,001+']

function CompanyLogo({ name, logo }: { name: string; logo: string }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map(word => [...word][0]).join('').toUpperCase()
  return (
    <span className="profile-company-logo" aria-hidden="true">
      {logo ? <img src={logo} alt="" width="64" height="64" /> : initials || <Building2 size={24} />}
    </span>
  )
}

function PublicProfilePreview({ profile, dialog }: {
  profile: ReturnType<typeof publicCompanyProfile>
  dialog: React.RefObject<HTMLDialogElement | null>
}) {
  const links = [
    { label: 'Company website', url: profile.website },
    { label: 'Company LinkedIn', url: profile.linkedin },
    ...profile.socialLinks.map((url, index) => ({ label: 'Company social link ' + (index + 1), url })),
  ].filter(link => link.url)

  return (
    <dialog ref={dialog} className="profile-preview" aria-labelledby="public-company-preview-heading">
      <header className="profile-preview-bar">
        <div>
          <p className="company-eyebrow">Visible company information</p>
          <h2 id="public-company-preview-heading">Public profile preview</h2>
        </div>
        <form method="dialog">
          <button className="profile-preview-close" aria-label="Close public profile preview" autoFocus><X size={21} aria-hidden="true" /></button>
        </form>
      </header>
      <p className="profile-preview-note">This preview includes unsaved edits. It is visible only to you in this workspace.</p>
      <article className="profile-preview-card">
        <header className="profile-preview-identity">
          <CompanyLogo name={profile.companyName} logo={profile.logo} />
          <div>
            <h3>{profile.companyName || 'Your company'}</h3>
            <div className="company-verification"><span>{profile.verification}</span></div>
          </div>
        </header>
        <dl className="profile-preview-facts">
          <div><dt>Industry</dt><dd>{profile.industry || 'Not provided'}</dd></div>
          <div><dt>Company size</dt><dd>{profile.companySize || 'Not provided'}</dd></div>
          <div><dt>Location</dt><dd>{profile.location || 'Not provided'}</dd></div>
        </dl>
        <div>
          <h4>About the company</h4>
          <p className="profile-overview">{profile.about || 'Your company overview will appear here.'}</p>
        </div>
        {!!links.length && (
          <ul className="profile-preview-links" role="list">
            {links.map(({ label, url }) => <li key={label}><a href={url} target="_blank" rel="noreferrer">
              {label} <ExternalLink size={14} aria-hidden="true" />
            </a></li>)}
          </ul>
        )}
      </article>
    </dialog>
  )
}

type EditableText = Exclude<keyof CompanyProfile, 'id' | 'logo' | 'verification' | 'socialLinks'>

function profileChanged(left: CompanyProfile, right: CompanyProfile) {
  return (Object.keys(left) as (keyof CompanyProfile)[]).some(key => key === 'socialLinks'
    ? left.socialLinks.join('\n') !== right.socialLinks.join('\n')
    : key !== 'verification' && left[key] !== right[key],
  )
}

export function CompanyProfilePage({ account }: { account: CompanyAccount }) {
  const [saved, setSaved] = useState(() => loadCompanyProfile(account))
  const [draft, setDraft] = useState(saved)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [logoError, setLogoError] = useState('')
  const [readingLogo, setReadingLogo] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const logoRead = useRef(0)
  const dirty = profileChanged(draft, saved)
  const [conflicted, setConflicted] = useState(false)
  useUnsavedDraft(dirty)

  useEffect(() => {
    function refresh() {
      if (activeAccount()?.id !== account.id) return
      const latest = loadCompanyProfile(account)
      if (dirty || readingLogo) {
        setSaved(previous => previous.verification === latest.verification ? previous : { ...previous, verification: latest.verification })
      } else {
        setSaved(latest)
        setDraft(latest)
        setConflicted(false)
      }
    }

    function restore(event: PageTransitionEvent) {
      if (event.persisted) refresh()
    }

    function sync(event: StorageEvent) {
      if (event.storageArea === localStorage && (
        event.key === companyProfileKey(account.id) || event.key === companyVerificationRequestKey(account.id)
      )) refresh()
    }

    window.addEventListener('pageshow', restore)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('storage', sync)
    }
  }, [account, dirty, readingLogo])

  function loadLatest() {
    const latest = loadCompanyProfile(account)
    setSaved(latest)
    setDraft(latest)
    setConflicted(false)
    setError('')
  }

  function checkForConflict() {
    if (!profileChanged(loadCompanyProfile(account), saved)) return
    setConflicted(true)
    throw new Error('This profile changed in another tab. Reload the saved profile before editing again.')
  }

  const requirements = companyVerificationRequirements(draft)
  const allComplete = requirements.every(item => item.complete)
  const canRequest = allComplete && !dirty && !readingLogo && saved.verification === 'Unverified'

  function update<K extends EditableText | 'logo' | 'socialLinks'>(key: K, value: CompanyProfile[K]) {
    setDraft(previous => ({ ...previous, [key]: value }))
    setError('')
    setNotice('')
  }

  function input(key: EditableText) {
    return { name: key, value: draft[key], onChange: (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => update(key, event.currentTarget.value) }
  }

  async function chooseLogo(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    const sequence = ++logoRead.current
    setReadingLogo(false)
    setLogoError('')
    if (!companyLogoTypes.some(type => type === file.type) || !file.size || file.size > companyLogoMaxBytes) {
      setLogoError('Choose a PNG, JPEG, WebP, or GIF image of 256 KB or less.')
      return
    }
    setReadingLogo(true)
    try {
      const data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error())
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(file)
      })
      const image = new Image()
      image.src = data
      await image.decode()
      if (sequence === logoRead.current) update('logo', data)
    } catch {
      if (sequence === logoRead.current) setLogoError('This image could not be opened. Choose a different company logo.')
    } finally {
      if (sequence === logoRead.current) setReadingLogo(false)
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (readingLogo) return
    try {
      checkForConflict()
      const profile = saveCompanyProfile(account, draft)
      setSaved(profile)
      setDraft(profile)
      setError('')
      setNotice('Company profile saved in this browser.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The company profile could not be saved.')
      setNotice('')
    }
  }

  function requestVerification() {
    if (!canRequest) return
    try {
      checkForConflict()
      const profile = requestCompanyVerification(account)
      setSaved(profile)
      setDraft(profile)
      setError('')
      setNotice('Demo verification request submitted. Approval requires review.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The request could not be saved.')
      setNotice('')
    }
  }

  function removeLogo() {
    logoRead.current++
    setReadingLogo(false)
    setLogoError('')
    update('logo', '')
  }

  return (
    <>
      <header className="company-intro profile-intro">
        <div>
          <p className="company-eyebrow">Recruiter workspace</p>
          <h1>Company Profile</h1>
          <p>Tell students about your company and prepare for verification at your own pace.</p>
        </div>
        <button type="button" className="button button-secondary compact" onClick={() => dialog.current?.showModal()}>
          <Eye size={17} aria-hidden="true" /> Preview public profile
        </button>
      </header>
      <div className="profile-editor-layout">
        <form className="profile-editor-form" onSubmit={save} id="company-profile-form">
          <section className="company-panel profile-form-panel" aria-labelledby="profile-company-heading">
            <header>
              <Globe2 size={19} aria-hidden="true" />
              <div>
                <h2 id="profile-company-heading">Company information</h2>
                <p>These fields appear in your public profile preview.</p>
              </div>
            </header>
            <div className="profile-logo-control">
              <CompanyLogo name={draft.companyName} logo={draft.logo} />
              <div>
                <label className="profile-label" htmlFor="profile-logo"><ImagePlus size={16} aria-hidden="true" /> Company logo</label>
                <input id="profile-logo" type="file" accept={companyLogoTypes.join(',')} onChange={chooseLogo} aria-describedby="profile-logo-help" />
                <p id="profile-logo-help">PNG, JPEG, WebP, or GIF. Up to 256 KB.</p>
                {readingLogo && <p role="status">Reading logo…</p>}
                {logoError && <p className="profile-logo-error" role="alert">{logoError}</p>}
                {(draft.logo || readingLogo) && <button className="profile-text-button" type="button" onClick={removeLogo}>Remove logo</button>}
              </div>
            </div>
            <div className="profile-fields">
              <label className="profile-wide-field">Company name <span>(required)</span>
                <input {...input('companyName')} required autoComplete="organization" maxLength={companyProfileLimits.companyName} />
              </label>
              <label>Industry
                <input {...input('industry')} maxLength={companyProfileLimits.industry} />
              </label>
              <label>Company size
                <select {...input('companySize')}>
                  <option value="">Select company size</option>
                  {draft.companySize && !companySizes.includes(draft.companySize) && <option>{draft.companySize}</option>}
                  {companySizes.map(size => <option key={size}>{size}</option>)}
                </select>
              </label>
              <label className="profile-wide-field">Location
                <input {...input('location')} maxLength={companyProfileLimits.location} />
              </label>
              <label className="profile-wide-field">About the company
                <textarea {...input('about')} rows={4} maxLength={companyProfileLimits.about} />
              </label>
              <label className="profile-wide-field">Official website
                <input {...input('website')} type="url" autoComplete="url" placeholder="https://example.com" maxLength={companyProfileLimits.website} />
              </label>
              <label className="profile-wide-field">Official LinkedIn URL
                <input {...input('linkedin')} type="url" placeholder="https://www.linkedin.com/company/example" maxLength={companyProfileLimits.linkedin} />
              </label>
              <label className="profile-wide-field">Other social media links
                <textarea name="socialLinks" value={draft.socialLinks.join('\n')} rows={3}
                  onChange={event => update('socialLinks', event.currentTarget.value.split('\n'))}
                  maxLength={companySocialLinkLimit * (companyProfileLimits.socialLink + 1) - 1} aria-describedby="profile-social-help" />
                <small id="profile-social-help">Enter one URL per line, up to five.</small>
              </label>
            </div>
          </section>

          <section className="company-panel profile-form-panel" aria-labelledby="profile-recruiter-heading">
            <header>
              <LockKeyhole size={19} aria-hidden="true" />
              <div>
                <h2 id="profile-recruiter-heading">Recruiter information</h2>
                <p>These details are private and stay out of your public profile preview.</p>
              </div>
            </header>
            <div className="profile-fields">
              <label>Recruiter's full name
                <input {...input('recruiterName')} autoComplete="section-recruiter name" maxLength={companyProfileLimits.recruiterName} />
              </label>
              <label>Position or designation
                <input {...input('recruiterPosition')} autoComplete="section-recruiter organization-title" maxLength={companyProfileLimits.recruiterPosition} />
              </label>
              <label>Official contact email
                <input {...input('recruiterEmail')} type="email" autoComplete="section-recruiter email" maxLength={companyProfileLimits.recruiterEmail} />
              </label>
              <label>Contact phone <span>(optional)</span>
                <input {...input('recruiterPhone')} type="tel" autoComplete="section-recruiter tel" maxLength={companyProfileLimits.recruiterPhone} />
              </label>
              <label className="profile-wide-field">Source of contact
                <input {...input('contactSource')} maxLength={companyProfileLimits.contactSource} placeholder="For example, a company directory or referral" />
              </label>
              <label className="profile-wide-field">Recruiter's social media profile
                <input {...input('recruiterSocial')} type="url" maxLength={companyProfileLimits.recruiterSocial} />
              </label>
            </div>
          </section>

          <div className="company-panel profile-save">
            <button type="submit" className="button button-primary compact" disabled={readingLogo}>Save profile</button>
            {conflicted && <button type="button" className="button button-secondary compact" onClick={loadLatest}>Discard edits and reload</button>}
            <span className="profile-save-state">{dirty ? 'Unsaved changes' : 'Saved changes stay in this browser.'}</span>
          </div>
        </form>

        <aside className="company-panel profile-verification" aria-labelledby="profile-verification-heading">
          <ShieldCheck size={23} aria-hidden="true" />
          <h2 id="profile-verification-heading">Company verification</h2>
          <div className="company-verification"><span>{saved.verification}</span></div>
          <p>Verification is optional. Your workspace remains available while you complete these details.</p>
          <ol className="profile-requirements" role="list" aria-label="Verification requirements">
            {requirements.map(({ label, complete }) => {
              const Icon = complete ? Check : Circle
              return (
                <li key={label}>
                  <Icon size={17} aria-hidden="true" />
                  <span>{label}</span><strong data-complete={complete}>{complete ? 'Complete' : 'Missing'}</strong>
                </li>
              )
            })}
          </ol>
          <p id="profile-verification-help">
            {saved.verification === 'Verification pending' ? 'Your demo request is pending. Approval requires a review that is unavailable in this prototype.'
              : saved.verification === 'Verified' ? 'This company profile has verified status.'
                : !allComplete ? 'Complete all five requirements and save your profile to request a demo review.'
                  : dirty ? 'Save your changes to request a demo review.'
                    : 'Your saved profile is ready for a demo verification request.'}
          </p>
          {saved.verification === 'Unverified' && (
            <button type="button" className="button button-secondary compact" disabled={!canRequest} onClick={requestVerification}
              aria-describedby="profile-verification-help">Request verification</button>
          )}
        </aside>
      </div>
      <div className="profile-feedback" aria-live="polite">
        {error && <p className="profile-save-error" role="alert">{error}</p>}
        {notice && <p className="profile-save-notice" role="status"><Check size={18} aria-hidden="true" /> {notice}</p>}
      </div>
      <PublicProfilePreview profile={publicCompanyProfile({ ...draft, verification: saved.verification })} dialog={dialog} />
    </>
  )
}
