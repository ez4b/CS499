import { useState } from 'react'
import { activities as initialActivities } from '../data/mockData.js'
import { getSpots } from '../utils/helpers.js'

// Holds the list of activities in React state and provides the actions
// the UI needs: join, leave, create, edit, and cancel.
export default function useActivities(currentUserId) {
  const [activities, setActivities] = useState(initialActivities)

  // Replaces one activity using an update function.
  function updateActivity(activityId, changeFn) {
    setActivities((current) =>
      current.map((activity) => (activity.id === activityId ? changeFn(activity) : activity)),
    )
  }

  function joinActivity(activityId) {
    updateActivity(activityId, (activity) => {
      const alreadyIn =
        activity.hostId === currentUserId || activity.participantIds.includes(currentUserId)
      const full = getSpots(activity).left === 0

      // Ignore the click if the user is already going, it is full, or it was canceled.
      if (alreadyIn || full || activity.status !== 'active') return activity
      return { ...activity, participantIds: [...activity.participantIds, currentUserId] }
    })
  }

  function leaveActivity(activityId) {
    updateActivity(activityId, (activity) => ({
      ...activity,
      participantIds: activity.participantIds.filter((id) => id !== currentUserId),
    }))
  }

  // formValues comes from ActivityForm. Returns the new activity.
  function createActivity(formValues) {
    const newActivity = {
      id: `a${Date.now()}`,
      ...formValues,
      hostId: currentUserId,
      participantIds: [],
      status: 'active',
    }
    // New activities go first so they are easy to spot.
    setActivities((current) => [newActivity, ...current])
    return newActivity
  }

  function editActivity(activityId, formValues) {
    updateActivity(activityId, (activity) => ({ ...activity, ...formValues }))
  }

  function cancelActivity(activityId) {
    updateActivity(activityId, (activity) => ({ ...activity, status: 'canceled' }))
  }

  return { activities, joinActivity, leaveActivity, createActivity, editActivity, cancelActivity }
}
