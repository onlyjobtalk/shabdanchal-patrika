import { useState, type FormEvent } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { EDITORIAL_BOARD, type EditorialMember } from '../../data/journalData';
import {
  deleteBoardMemberAdmin,
  sanitizeId,
  saveBoardMemberAdmin,
  type CmsBoardMember,
} from '../../services/cmsService';

interface AdminBoardTabProps {
  remoteMembers: CmsBoardMember[];
  onChanged: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

const ROLE_GROUPS: EditorialMember['roleGroup'][] = [
  'संपादन',
  'परामर्श मंडल',
  'समीक्षा एवं भाषा',
  'तकनीकी प्रबंधन',
];

interface MemberForm {
  isExistingInFirestore: boolean;
  id: string;
  name: string;
  role: string;
  roleGroup: EditorialMember['roleGroup'];
  designation: string;
  institution: string;
  email: string;
  phone: string;
  photo: string;
  photoScale: boolean;
  note: string;
  sortOrder: number;
}

export function AdminBoardTab({ remoteMembers, onChanged, notify }: AdminBoardTabProps) {
  const [form, setForm] = useState<MemberForm | null>(null);
  const [saving, setSaving] = useState(false);

  const remoteIds = new Set(remoteMembers.map((m) => m.id));
  const combined: CmsBoardMember[] = [
    ...remoteMembers,
    ...EDITORIAL_BOARD.filter((l) => !remoteIds.has(l.id)).map((l, idx) => ({
      ...l,
      sortOrder: (idx + 1) * 10,
      ownerId: '',
      isFromFirestore: false,
    })),
  ].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form || !form.name.trim() || !form.role.trim()) return;
    setSaving(true);
    try {
      const id = form.isExistingInFirestore ? form.id : sanitizeId(form.id || form.name, 'member');
      await saveBoardMemberAdmin(
        {
          id,
          name: form.name,
          role: form.role,
          roleGroup: form.roleGroup,
          designation: form.designation,
          institution: form.institution,
          email: form.email,
          phone: form.phone,
          photo: form.photo,
          photoScale: form.photoScale,
          note: form.note,
          sortOrder: Number(form.sortOrder) || 50,
        },
        form.isExistingInFirestore
      );
      notify('संपादक मंडल सदस्य सहेजा गया।');
      setForm(null);
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'सदस्य सहेजने में त्रुटि आई।', true);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBoardMemberAdmin(id);
      notify('सदस्य हटाया गया।');
      await onChanged();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'सदस्य हटाने में त्रुटि आई।', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-[26px] text-[#0D2447]">संपादक मंडल प्रबंधन</h2>
          <p className="text-[13.5px] text-[#464A56]">सदस्यों की फ़ोटो, पद, संस्थान एवं संपर्क जानकारी जोड़ें या अपडेट करें।</p>
        </div>
        <button
          type="button"
          onClick={() =>
            setForm({
              isExistingInFirestore: false,
              id: '',
              name: '',
              role: '',
              roleGroup: 'समीक्षा एवं भाषा',
              designation: '',
              institution: '',
              email: '',
              phone: '',
              photo: '',
              photoScale: false,
              note: '',
              sortOrder: (combined.length + 1) * 10,
            })
          }
          className="inline-flex items-center gap-2 bg-[#14536E] hover:bg-[#0D2447] text-white rounded-xl text-[13.5px] font-semibold px-5 py-2.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>नया सदस्य जोड़ें</span>
        </button>
      </div>

      {form && (
        <form
          onSubmit={handleSave}
          className="bg-white border border-[#DED9CB] border-t-4 border-t-[#14536E] rounded-3xl p-6 space-y-4 shadow-md"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[#DED9CB]">
            <h3 className="font-display text-[22px] text-[#0D2447]">
              {form.isExistingInFirestore ? 'सदस्य विवरण संपादित करें' : 'नया सदस्य जोड़ें'}
            </h3>
            <button type="button" onClick={() => setForm(null)} className="p-1.5 border border-[#DED9CB] rounded-xl cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-[13px]">
            <label className="space-y-1">
              <span className="font-medium block">पूरा नाम *</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium block">भूमिका *</span>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="समीक्षा समिति"
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium block">समूह</span>
              <select
                value={form.roleGroup}
                onChange={(e) =>
                  setForm({ ...form, roleGroup: e.target.value as EditorialMember['roleGroup'] })
                }
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              >
                {ROLE_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1">
              <span className="font-medium block">पदनाम</span>
              <input
                type="text"
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="font-medium block">संस्थान</span>
              <input
                type="text"
                value={form.institution}
                onChange={(e) => setForm({ ...form, institution: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium block">ईमेल</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium block">मोबाइल</span>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium block">क्रम संख्या</span>
              <input
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1 md:col-span-2">
              <span className="font-medium block">फ़ोटो URL</span>
              <input
                type="text"
                value={form.photo}
                onChange={(e) => setForm({ ...form, photo: e.target.value })}
                placeholder="https://... या /src/assets/images/..."
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
            <label className="space-y-1">
              <span className="font-medium block">संक्षिप्त परिचय / टिप्पणी</span>
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="w-full px-3 py-2 bg-[#FAF8F3] border border-[#DED9CB] rounded-xl"
              />
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-[#DED9CB]">
            <button type="button" onClick={() => setForm(null)} className="px-4 py-2 border border-[#DED9CB] rounded-xl text-[13px] cursor-pointer">
              रद्द करें
            </button>
            <button type="submit" disabled={saving} className="px-6 py-2 bg-[#0D2447] hover:bg-[#14536E] text-white rounded-xl text-[13px] font-semibold cursor-pointer">
              {saving ? 'सहेज रहे हैं...' : 'सदस्य सहेजें'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {combined.map((member) => (
          <div key={member.id} className="bg-white border border-[#DED9CB] rounded-2xl p-4 flex items-start gap-3.5 shadow-sm">
            {member.photo ? (
              <img
                src={member.photo}
                alt={member.name}
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-full object-cover object-top border border-[#C28E27] shrink-0"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#0D2447] text-[#F0D797] flex items-center justify-center font-display text-[18px] shrink-0">
                {member.name.slice(0, 1)}
              </div>
            )}
            <div className="flex-1 min-w-0 space-y-0.5">
              <p className="text-[11px] font-semibold text-[#14536E]">{member.roleGroup}</p>
              <p className="font-display text-[18px] text-[#0D2447] leading-snug truncate">{member.name}</p>
              <p className="text-[12px] text-[#464A56] truncate">{member.role}</p>
            </div>
            <div className="flex flex-col gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    isExistingInFirestore: Boolean(member.isFromFirestore),
                    id: member.id,
                    name: member.name,
                    role: member.role,
                    roleGroup: member.roleGroup,
                    designation: member.designation,
                    institution: member.institution,
                    email: member.email || '',
                    phone: member.phone || '',
                    photo: member.photo || '',
                    photoScale: Boolean(member.photoScale),
                    note: member.note || '',
                    sortOrder: member.sortOrder,
                  })
                }
                className="p-1.5 bg-[#0D2447] text-white rounded-lg cursor-pointer"
                aria-label="संपादित करें"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              {member.isFromFirestore && (
                <button
                  type="button"
                  onClick={() => handleDelete(member.id)}
                  className="p-1.5 border border-[#7A1E24]/40 text-[#7A1E24] rounded-lg cursor-pointer"
                  aria-label="हटाएँ"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
