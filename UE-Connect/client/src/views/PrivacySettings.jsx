import PageHeader from '../components/PageHeader.jsx'
import SettingsList from '../components/SettingsList.jsx'
import { privacyOptions } from '../data/mockData.js'

function PrivacySettings({ values, onToggle, onBack }) {
  return (
    <div className="view view-narrow">
      <PageHeader title="Privacy Settings" subtitle="Control who can find and message you." onBack={onBack} />
      <SettingsList options={privacyOptions} values={values} onToggle={onToggle} />
      <p className="hint-text">Settings are saved for this session only in the prototype.</p>
    </div>
  )
}

export default PrivacySettings
