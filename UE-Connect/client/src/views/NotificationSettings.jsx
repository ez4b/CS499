import PageHeader from '../components/PageHeader.jsx'
import SettingsList from '../components/SettingsList.jsx'
import { notificationOptions } from '../data/mockData.js'

function NotificationSettings({ values, onToggle, onBack }) {
  return (
    <div className="view view-narrow">
      <PageHeader title="Notification settings" subtitle="Choose which alerts you get." onBack={onBack} />
      <SettingsList options={notificationOptions} values={values} onToggle={onToggle} />
      <p className="hint-text">Settings are saved for this session only in the prototype.</p>
    </div>
  )
}

export default NotificationSettings
