import { studentStorage } from '../auth/auth-store'
import { useRef, useState } from 'react'
import { passportStorageKey } from '../passport/passport-storage'
import { plannerDismissedStorageKey, plannerStorageKey } from '../planner/planner-storage'

import { resetDiscovery } from '../discovery/discovery-store'
import { recruitmentStorageKey } from '../recruitment/recruitment-state'

const demoKeys = [
  recruitmentStorageKey,
  passportStorageKey, plannerStorageKey, plannerDismissedStorageKey, 'skillowave.mentor.conversations.v1',
  'skillowave.project-activity.v1', 'skillowave.roadmap.v1', 'skillowave.industry.v1',
]

export function DemoSettings({ accountId, onOpenPrivacy, onOpenDiscovery }: { accountId: string; onOpenPrivacy: () => void; onOpenDiscovery: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [error, setError] = useState(false)

  async function reset() {
    try {
      await resetDiscovery(accountId)
      for (const key of demoKeys) studentStorage.removeItem(key)
      window.location.replace(import.meta.env.BASE_URL + 'dashboard')
    } catch {
      setError(true)
    }
  }

  return (
    <section className="workspace-placeholder" aria-labelledby="demo-settings-title">
      <p>Local demo workspace</p>
      <h1 id="demo-settings-title">Settings</h1>
      <p>Review your Passport privacy or restore the starting demo. These settings apply to this browser.</p>
      <div className="overview-dialog-actions">
        <button type="button" className="button button-secondary compact" onClick={onOpenDiscovery}>Manage Talent Discovery</button>
        <button type="button" className="button button-secondary compact" onClick={onOpenPrivacy}>Manage Passport privacy</button>
        <button type="button" className="button button-secondary compact" onClick={() => { setError(false); dialog.current?.showModal() }}>Reset demo data</button>
      </div>
      <dialog ref={dialog} className="overview-project-dialog" aria-labelledby="demo-reset-title">
        <h2 id="demo-reset-title">Restore the starting demo?</h2>
        <p>This clears this browser’s Skillowave planner, conversations, submissions, progress, sharing choices, job bookmarks, and private sample application records. You will opt out of Talent Discovery. Existing recruiter invitations and company applications remain in your history.</p>
        {error && <p role="alert">Browser storage could not be cleared.</p>}
        <form method="dialog" className="overview-dialog-actions">
          <button className="button button-secondary compact" autoFocus>Cancel</button>
          <button className="button button-primary compact" type="button" onClick={reset}>Confirm demo reset</button>
        </form>
      </dialog>
    </section>
  )
}
