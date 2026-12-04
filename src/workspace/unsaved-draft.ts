import { useEffect } from 'react'

const drafts = new Set<symbol>()
let authNavigation = false

export function permitAuthNavigation() {
  authNavigation = true
}

export function useUnsavedDraft(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return
    const id = Symbol()
    drafts.add(id)
    function warn(event: BeforeUnloadEvent) {
      if (authNavigation) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => {
      drafts.delete(id)
      window.removeEventListener('beforeunload', warn)
    }
  }, [dirty])
}

export function canLeaveWorkspaceDraft() {
  return drafts.size === 0 || window.confirm('Leave this page? Unsaved changes may be lost.')
}
