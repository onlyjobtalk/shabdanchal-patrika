import { useState, type FormEvent } from 'react';
import { Mail, Plus, Save, Trash2 } from 'lucide-react';
import { BOOTSTRAP_ADMIN_EMAIL } from '../../firebase';
import {
  addAdminUser,
  deleteMessageAdmin,
  deleteSubmissionAdmin,
  removeAdminUser,
  saveSiteSettingsAdmin,
  updateMessageStatusAdmin,
  updateSubmissionStatusAdmin,
  type AdminRecord,
  type ContactMessageRecord,
  type SiteSettingsData,
  type SubmissionRecord,
} from '../../services/cmsService';

// ------------------------------------------------------------------
// Submissions Inbox Tab
// ------------------------------------------------------------------
export function AdminSubmissionsTab({
  submissions,
  onChanged,
  notify,
}: {
  submissions: SubmissionRecord[];
  onChanged: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const statusLabels: Record<SubmissionRecord['status'], string> = {
    new: 'नया',
    reviewing: 'समीक्षाधीन',
    accepted: 'स्वीकृत',
    rejected: 'अस्वीकृत',
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[26px] text-[#0D2447]">प्राप्त शोध-पत्र इनबॉक्स</h2>
        <p className="text-[13.5px] text-[#464A56]">वेबसाइट फ़ॉर्म से भेजे गए सभी शोध-पत्र प्रस्ताव (केवल एडमिन को दृश्य)।</p>
      </div>
      {submissions.length === 0 ? (
        <div className="bg-white border border-[#DED9CB] rounded-2xl p-12 text-center text-[#5B5F6B]">
          अभी कोई नया शोध-पत्र प्रस्ताव प्राप्त नहीं हुआ है।
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub) => (
            <div key={sub.id} className="bg-white border border-[#DED9CB] border-t-4 border-t-[#C28E27] rounded-2xl p-6 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[12px] font-semibold text-[#7A1E24]">
                    {statusLabels[sub.status]} · {sub.discipline || 'शोध'} · {sub.citationStyle || 'MLA'}
                  </p>
                  <h3 className="font-display text-[22px] text-[#0D2447]">{sub.title}</h3>
                  <p className="text-[13px] text-[#464A56]">
                    <strong>{sub.authorName}</strong> — {sub.affiliation}
                  </p>
                  <p className="text-[12.5px] text-[#14536E] font-mono">
                    {sub.email} · {sub.phone}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={sub.status}
                    onChange={async (e) => {
                      try {
                        await updateSubmissionStatusAdmin(
                          sub.id,
                          e.target.value as SubmissionRecord['status']
                        );
                        notify('शोध-पत्र की स्थिति अपडेट हो गई।');
                        await onChanged();
                      } catch (err) {
                        notify(err instanceof Error ? err.message : 'त्रुटि आई।', true);
                      }
                    }}
                    className="px-3 py-1.5 text-[12.5px] bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
                  >
                    <option value="new">नया</option>
                    <option value="reviewing">समीक्षाधीन</option>
                    <option value="accepted">स्वीकृत</option>
                    <option value="rejected">अस्वीकृत</option>
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteSubmissionAdmin(sub.id);
                      notify('प्रस्ताव हटाया गया।');
                      await onChanged();
                    }}
                    className="p-2 border border-[#7A1E24]/35 text-[#7A1E24] rounded-xl hover:bg-[#FCF3F3] cursor-pointer"
                    aria-label="हटाएँ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-[13.5px] leading-[1.75] text-[#3F434F] bg-[#FAF8F3] p-3.5 border border-[#DED9CB]/70 rounded-xl">
                {sub.abstract}
              </p>
              <p className="text-[12px] text-[#5B5F6B]">बीज शब्द: {sub.keywords}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// Contact Messages Inbox Tab
// ------------------------------------------------------------------
export function AdminMessagesTab({
  messages,
  onChanged,
  notify,
}: {
  messages: ContactMessageRecord[];
  onChanged: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[26px] text-[#0D2447]">संपर्क संदेश इनबॉक्स</h2>
        <p className="text-[13.5px] text-[#464A56]">संपर्क करें पृष्ठ से आए सभी पाठक एवं लेखक संदेश।</p>
      </div>
      {messages.length === 0 ? (
        <div className="bg-white border border-[#DED9CB] rounded-2xl p-12 text-center text-[#5B5F6B]">
          अभी कोई संपर्क संदेश प्राप्त नहीं हुआ है।
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="bg-white border border-[#DED9CB] border-t-4 border-t-[#14536E] rounded-2xl p-6 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-[12px] font-semibold text-[#14536E]">{msg.subject}</p>
                  <p className="font-display text-[20px] text-[#0D2447]">{msg.name}</p>
                  <p className="text-[12.5px] font-mono text-[#464A56]">
                    {msg.email} {msg.phone ? `· ${msg.phone}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={msg.status}
                    onChange={async (e) => {
                      await updateMessageStatusAdmin(
                        msg.id,
                        e.target.value as ContactMessageRecord['status']
                      );
                      notify('संदेश स्थिति अपडेट हो गई।');
                      await onChanged();
                    }}
                    className="px-3 py-1.5 text-[12.5px] bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
                  >
                    <option value="new">नया</option>
                    <option value="read">पढ़ा गया</option>
                    <option value="replied">उत्तर दिया</option>
                  </select>
                  <a
                    href={`mailto:${msg.email}?subject=${encodeURIComponent('Re: ' + msg.subject)}`}
                    className="p-2 bg-[#0D2447] text-white rounded-xl"
                    aria-label="ईमेल उत्तर दें"
                  >
                    <Mail className="w-4 h-4" />
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteMessageAdmin(msg.id);
                      notify('संदेश हटाया गया।');
                      await onChanged();
                    }}
                    className="p-2 border border-[#7A1E24]/35 text-[#7A1E24] rounded-xl hover:bg-[#FCF3F3] cursor-pointer"
                    aria-label="हटाएँ"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-[14px] leading-[1.75] text-[#161922] bg-[#FAF8F3] p-3.5 border border-[#DED9CB]/70 rounded-xl whitespace-pre-line">
                {msg.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ------------------------------------------------------------------
// Site Settings Tab
// ------------------------------------------------------------------
export function AdminSettingsTab({
  initialSettings,
  existsInFirestore,
  onChanged,
  notify,
}: {
  initialSettings: SiteSettingsData;
  existsInFirestore: boolean;
  onChanged: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [form, setForm] = useState<SiteSettingsData>(initialSettings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteSettingsAdmin(form, existsInFirestore);
      notify('वेबसाइट सेटिंग्स सफलतापूर्वक अपडेट हो गईं।');
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'सेटिंग्स सहेजने में त्रुटि आई।', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="bg-white border border-[#DED9CB] border-t-4 border-t-[#4D2552] rounded-3xl p-6 sm:p-8 space-y-5 shadow-sm">
      <div>
        <h2 className="font-display text-[26px] text-[#0D2447]">वेबसाइट सेटिंग्स एवं आमंत्रण सूचना</h2>
        <p className="text-[13.5px] text-[#464A56]">यहाँ किया गया बदलाव मुख्य पृष्ठ, फ़ुटर और संपर्क पेज पर लाइव दिखता है।</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[13px]">
        <label className="space-y-1">
          <span className="font-medium block">पत्रिका का नाम *</span>
          <input type="text" required value={form.fullTitle} onChange={(e) => setForm({ ...form, fullTitle: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1">
          <span className="font-medium block">वर्तमान संस्करण लेबल *</span>
          <input type="text" required value={form.volumeLabel} onChange={(e) => setForm({ ...form, volumeLabel: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="font-medium block">टैगलाइन</span>
          <input type="text" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1">
          <span className="font-medium block">आदर्श वाक्य (Motto)</span>
          <input type="text" value={form.motto} onChange={(e) => setForm({ ...form, motto: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1">
          <span className="font-medium block">आधिकारिक ईमेल *</span>
          <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1">
          <span className="font-medium block">प्रधान संपादक नाम</span>
          <input type="text" value={form.chiefEditorName} onChange={(e) => setForm({ ...form, chiefEditorName: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1">
          <span className="font-medium block">प्रधान संपादक मोबाइल</span>
          <input type="text" value={form.chiefEditorPhone} onChange={(e) => setForm({ ...form, chiefEditorPhone: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1">
          <span className="font-medium block">पता पंक्ति 1</span>
          <input type="text" value={form.addressLine1} onChange={(e) => setForm({ ...form, addressLine1: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1">
          <span className="font-medium block">पता पंक्ति 2</span>
          <input type="text" value={form.addressLine2} onChange={(e) => setForm({ ...form, addressLine2: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="font-medium block">आमंत्रण सूचना शीर्षक (Call for Papers)</span>
          <input type="text" value={form.noticeTitle} onChange={(e) => setForm({ ...form, noticeTitle: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="font-medium block">आमंत्रण सूचना संदेश</span>
          <textarea rows={2} value={form.noticeText} onChange={(e) => setForm({ ...form, noticeText: e.target.value })} className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </label>
      </div>
      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 bg-[#4D2552] hover:bg-[#0D2447] text-white rounded-xl text-[14px] font-semibold px-6 py-2.5 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'सहेज रहे हैं...' : 'सेटिंग्स सहेजें'}</span>
      </button>
    </form>
  );
}

// ------------------------------------------------------------------
// Admins Manager Tab
// ------------------------------------------------------------------
export function AdminUsersTab({
  admins,
  onChanged,
  notify,
}: {
  admins: AdminRecord[];
  onChanged: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}) {
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    if (!uid.trim() || !email.trim() || !name.trim()) return;
    try {
      await addAdminUser(uid.trim(), email.trim(), name.trim());
      setUid('');
      setEmail('');
      setName('');
      notify('नया एडमिन जोड़ा गया।');
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'एडमिन जोड़ने में त्रुटि आई।', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#FCF8EE] border border-[#DED9CB] border-t-4 border-t-[#C28E27] rounded-2xl p-5 space-y-1">
        <p className="text-[12px] font-semibold text-[#7A1E24]">मुख्य एडमिन (स्थायी)</p>
        <p className="font-mono text-[14px] text-[#0D2447]">{BOOTSTRAP_ADMIN_EMAIL}</p>
        <p className="text-[12.5px] text-[#464A56]">यह खाता हमेशा पूर्ण एडमिन अधिकारों के साथ अधिकृत रहेगा।</p>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-[#DED9CB] rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-[20px] text-[#0D2447]">अतिरिक्त एडमिन जोड़ें (Firebase UID द्वारा)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[13px]">
          <input type="text" required value={uid} onChange={(e) => setUid(e.target.value)} placeholder="Firebase Auth UID" className="px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ईमेल पता" className="px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="नाम" className="px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl" />
        </div>
        <button type="submit" className="inline-flex items-center gap-1.5 bg-[#0D2447] text-white rounded-xl text-[13px] font-semibold px-4 py-2 cursor-pointer">
          <Plus className="w-4 h-4" />
          <span>एडमिन जोड़ें</span>
        </button>
      </form>

      {admins.length > 0 && (
        <div className="bg-white border border-[#DED9CB] rounded-2xl overflow-hidden divide-y divide-[#DED9CB]">
          {admins.map((a) => (
            <div key={a.uid} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-[#0D2447]">{a.name}</p>
                <p className="text-[12.5px] font-mono text-[#464A56]">{a.email} · {a.uid}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await removeAdminUser(a.uid);
                  notify('एडमिन हटाया गया।');
                  await onChanged();
                }}
                className="p-2 border border-[#7A1E24]/35 text-[#7A1E24] rounded-xl hover:bg-[#FCF3F3] cursor-pointer"
                aria-label="हटाएँ"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
