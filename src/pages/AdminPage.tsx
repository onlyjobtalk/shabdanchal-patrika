import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Database,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { AdminArticlesTab } from '../components/admin/AdminArticlesTab';
import { AdminBoardTab } from '../components/admin/AdminBoardTab';
import {
  AdminMessagesTab,
  AdminSettingsTab,
  AdminSubmissionsTab,
  AdminUsersTab,
} from '../components/admin/AdminInboxAndSettings';
import { AdminIssuesTab } from '../components/admin/AdminIssuesTab';
import { useCms } from '../contexts/CmsContext';
import { JOURNAL_META } from '../data/journalData';
import {
  fetchAdminsList,
  fetchAllArticlesAdmin,
  fetchAllIssuesAdmin,
  fetchEditorialBoardFromFirestore,
  fetchMessagesAdmin,
  fetchSubmissionsAdmin,
  seedExistingSiteDataToFirestore,
  type AdminRecord,
  type CmsArticle,
  type CmsBoardMember,
  type CmsIssue,
  type ContactMessageRecord,
  type SubmissionRecord,
} from '../services/cmsService';

type AdminTab =
  | 'overview'
  | 'articles'
  | 'issues'
  | 'board'
  | 'submissions'
  | 'messages'
  | 'settings'
  | 'admins';

export function AdminPage() {
  const {
    authReady,
    user,
    isAdmin,
    adminCheckLoading,
    signInWithGoogle,
    signOutUser,
    settings,
    hasFirestoreSettings,
    refreshPublicData,
  } = useCms();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const [articles, setArticles] = useState<CmsArticle[]>([]);
  const [issues, setIssues] = useState<CmsIssue[]>([]);
  const [board, setBoard] = useState<CmsBoardMember[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);
  const [admins, setAdmins] = useState<AdminRecord[]>([]);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const [arts, iss, brd, subs, msgs, adm] = await Promise.all([
        fetchAllArticlesAdmin(),
        fetchAllIssuesAdmin(),
        fetchEditorialBoardFromFirestore(),
        fetchSubmissionsAdmin(),
        fetchMessagesAdmin(),
        fetchAdminsList(),
      ]);
      setArticles(arts);
      setIssues(iss);
      setBoard(brd);
      setSubmissions(subs);
      setMessages(msgs);
      setAdmins(adm);
      await refreshPublicData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'डेटा लोड करने में त्रुटि आई।', true);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, notify, refreshPublicData]);

  useEffect(() => {
    if (isAdmin) {
      void loadAllAdminData();
    }
  }, [isAdmin, loadAllAdminData]);

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const added = await seedExistingSiteDataToFirestore();
      notify(
        added > 0
          ? `${added} मूल रिकॉर्ड डेटाबेस में सिंक हो गए।`
          : 'सभी मूल रिकॉर्ड पहले से डेटाबेस में उपलब्ध हैं।'
      );
      await loadAllAdminData();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'सिंक करने में त्रुटि आई।', true);
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady || adminCheckLoading) {
    return (
      <section className="max-w-[700px] mx-auto px-5 py-24 text-center">
        <p className="font-display text-[24px] text-[#0D2447]">एडमिन सत्र जाँचा जा रहा है...</p>
      </section>
    );
  }

  // Signed-out login screen
  if (!user) {
    return (
      <section className="min-h-[75vh] bg-gradient-to-br from-[#0D2447] via-[#14536E] to-[#185742] flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full rounded-3xl bg-[#FAF8F3] border-t-4 border-[#C28E27] shadow-[0_24px_60px_rgba(0,0,0,0.3)] p-8 sm:p-10 text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-full bg-white p-1.5 border-2 border-[#C28E27] shadow-md">
            <img
              src={JOURNAL_META.logoEmblem}
              alt="शब्दांचल ई-पत्रिका"
              className="w-full h-full rounded-full object-contain"
            />
          </div>
          <div className="space-y-2">
            <p className="text-[12px] font-semibold text-[#7A1E24]">एडमिन पैनल · Admin Portal</p>
            <h1 className="font-display text-[30px] leading-tight text-[#0D2447]">
              संपादकीय प्रबंधन लॉगिन
            </h1>
            <p className="text-[14px] leading-[1.7] text-[#464A56]">
              पूरी वेबसाइट, शोध आलेख, कविताएँ, अंक, संपादक मंडल और संपर्क संदेश मैनेज करने हेतु अपने अधिकृत Google खाते से लॉगिन करें।
            </p>
          </div>
          <button
            type="button"
            onClick={async () => {
              try {
                await signInWithGoogle();
              } catch (err) {
                notify(
                  err instanceof Error ? err.message : 'लॉगिन पूरा नहीं हो सका।',
                  true
                );
              }
            }}
            className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl bg-[#0D2447] hover:bg-[#7A1E24] text-white text-[15px] font-semibold py-3.5 px-6 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-5 h-5 text-[#F0D797]" />
            <span>Google से एडमिन लॉगिन करें</span>
          </button>
          {toast && (
            <p className={`text-[13px] rounded-xl p-2.5 ${toast.isError ? 'bg-[#FCF3F3] text-[#7A1E24]' : 'bg-[#F2F8F5] text-[#185742]'}`}>
              {toast.msg}
            </p>
          )}
          <a href="#/" className="block text-[13px] text-[#464A56] hover:text-[#0D2447] underline underline-offset-4">
            ← मुख्य वेबसाइट पर लौटें
          </a>
        </div>
      </section>
    );
  }

  // Signed in, but not an authorized admin
  if (!isAdmin) {
    return (
      <section className="max-w-lg mx-auto px-5 py-24">
        <div className="rounded-3xl bg-white border border-[#DED9CB] border-t-4 border-t-[#7A1E24] p-8 text-center space-y-4 shadow-md">
          <h1 className="font-display text-[28px] text-[#7A1E24]">पहुँच अस्वीकृत</h1>
          <p className="text-[14px] text-[#464A56] leading-[1.75]">
            आपका खाता <span className="font-mono text-[#0D2447]">{user.email}</span> एडमिन के रूप में अधिकृत नहीं है। कृपया मुख्य एडमिन से संपर्क करें अथवा दूसरे खाते से लॉगिन करें।
          </p>
          <p className="text-[12px] font-mono rounded-xl bg-[#FAF8F3] border border-[#DED9CB] p-2.5 break-all">
            आपका UID: {user.uid}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={signOutUser}
              className="rounded-xl bg-[#7A1E24] text-white text-[13px] font-semibold px-5 py-2.5 cursor-pointer"
            >
              लॉगआउट करें
            </button>
            <a href="#/" className="rounded-xl border border-[#0D2447] text-[#0D2447] text-[13px] font-semibold px-5 py-2.5">
              मुख्य पृष्ठ
            </a>
          </div>
        </div>
      </section>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'सारांश', icon: LayoutDashboard },
    { id: 'articles', label: 'लेख / कविताएँ', icon: FileText, count: articles.length },
    { id: 'issues', label: 'अंक प्रबंधन', icon: BookOpen, count: issues.length },
    { id: 'board', label: 'संपादक मंडल', icon: Users, count: board.length },
    { id: 'submissions', label: 'शोध-पत्र', icon: Inbox, count: submissions.filter((s) => s.status === 'new').length },
    { id: 'messages', label: 'संदेश', icon: Mail, count: messages.filter((m) => m.status === 'new').length },
    { id: 'settings', label: 'सेटिंग्स', icon: Settings },
    { id: 'admins', label: 'एडमिन सूची', icon: ShieldCheck },
  ];

  return (
    <div className="bg-[#FAF8F3] min-h-screen">
      {/* Top Admin Header Band */}
      <section className="bg-gradient-to-r from-[#0D2447] via-[#14536E] to-[#185742] text-white border-b-4 border-[#C28E27]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-white p-1 shrink-0">
              <img src={JOURNAL_META.logoEmblem} alt="" className="w-full h-full rounded-full object-contain" />
            </div>
            <div>
              <p className="text-[11.5px] font-semibold text-[#F0D797]">शब्दांचल CMS एडमिन डैशबोर्ड</p>
              <h1 className="font-display text-[26px] leading-tight">संपूर्ण वेबसाइट प्रबंधन</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[12.5px] text-[#E6ECF3] font-mono hidden sm:inline">
              {user.email}
            </span>
            <button
              type="button"
              onClick={loadAllAdminData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[12.5px] font-medium px-3.5 py-2 border border-white/25 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>ताज़ा करें</span>
            </button>
            <button
              type="button"
              onClick={signOutUser}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#7A1E24] hover:bg-[#5F161B] text-white text-[12.5px] font-semibold px-4 py-2 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>लॉगआउट</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-8 space-y-6">
        {toast && (
          <div
            className={`px-4 py-3 rounded-2xl text-[13.5px] font-medium border ${
              toast.isError
                ? 'bg-[#FCF3F3] border-[#7A1E24]/40 text-[#7A1E24]'
                : 'bg-[#F2F8F5] border-[#185742]/40 text-[#185742]'
            }`}
          >
            {toast.msg}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#DED9CB] pb-3">
          {tabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0D2447] text-white border-b-2 border-[#C28E27]'
                    : 'bg-white border border-[#DED9CB] text-[#464A56] hover:text-[#0D2447] hover:bg-[#FCF8EE]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`font-mono text-[11px] rounded-md px-1.5 py-0.5 tabular-nums ${
                      active ? 'bg-[#C28E27] text-white' : 'bg-[#F2F0E8] text-[#7A1E24]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="rounded-2xl bg-[#F2F8F5] border border-[#DED9CB] border-t-4 border-t-[#185742] p-6 space-y-1">
                <p className="text-[12px] font-semibold text-[#185742]">लाइव रचनाएँ (डेटाबेस)</p>
                <p className="font-display text-[36px] text-[#0D2447] tabular-nums">{articles.length}</p>
              </div>
              <div className="rounded-2xl bg-[#FCF3F3] border border-[#DED9CB] border-t-4 border-t-[#7A1E24] p-6 space-y-1">
                <p className="text-[12px] font-semibold text-[#7A1E24]">नए शोध-पत्र प्रस्ताव</p>
                <p className="font-display text-[36px] text-[#0D2447] tabular-nums">
                  {submissions.filter((s) => s.status === 'new').length}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F1F7FA] border border-[#DED9CB] border-t-4 border-t-[#14536E] p-6 space-y-1">
                <p className="text-[12px] font-semibold text-[#14536E]">नए संपर्क संदेश</p>
                <p className="font-display text-[36px] text-[#0D2447] tabular-nums">
                  {messages.filter((m) => m.status === 'new').length}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FCF8EE] border border-[#DED9CB] border-t-4 border-t-[#C28E27] p-6 space-y-1">
                <p className="text-[12px] font-semibold text-[#7A1E24]">अंक / संपादक सदस्य</p>
                <p className="font-display text-[36px] text-[#0D2447] tabular-nums">
                  {issues.length} / {board.length}
                </p>
              </div>
            </div>

            <div className="rounded-3xl bg-white border border-[#DED9CB] border-t-4 border-t-[#0D2447] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="space-y-1.5 max-w-[62ch]">
                <h2 className="font-display text-[23px] text-[#0D2447]">
                  मौजूदा वेबसाइट डेटा को डेटाबेस में सिंक करें
                </h2>
                <p className="text-[14px] text-[#464A56] leading-[1.7]">
                  प्रथम बार सेटअप करते समय इस बटन से सभी मूल शोध आलेख, कविताएँ, अंक, संपादक मंडल (11 सदस्य) और सेटिंग्स एक क्लिक में आपके Firebase डेटाबेस में कॉपी हो जाते हैं, ताकि आप उन्हें सीधे यहीं से एडिट कर सकें।
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeed}
                disabled={seeding}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D2447] hover:bg-[#185742] text-white text-[13.5px] font-semibold px-5 py-3 shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Database className="w-4 h-4 text-[#F0D797]" />
                <span>{seeding ? 'सिंक हो रहा है...' : 'मूल डेटा सिंक करें'}</span>
              </button>
            </div>
          </div>
        )}

        {tab === 'articles' && (
          <AdminArticlesTab
            remoteArticles={articles}
            defaultVolume={settings.volumeLabel}
            onChanged={loadAllAdminData}
            notify={notify}
          />
        )}

        {tab === 'issues' && (
          <AdminIssuesTab
            remoteIssues={issues}
            onChanged={loadAllAdminData}
            notify={notify}
          />
        )}

        {tab === 'board' && (
          <AdminBoardTab
            remoteMembers={board}
            onChanged={loadAllAdminData}
            notify={notify}
          />
        )}

        {tab === 'submissions' && (
          <AdminSubmissionsTab
            submissions={submissions}
            onChanged={loadAllAdminData}
            notify={notify}
          />
        )}

        {tab === 'messages' && (
          <AdminMessagesTab
            messages={messages}
            onChanged={loadAllAdminData}
            notify={notify}
          />
        )}

        {tab === 'settings' && (
          <AdminSettingsTab
            initialSettings={settings}
            existsInFirestore={hasFirestoreSettings}
            onChanged={loadAllAdminData}
            notify={notify}
          />
        )}

        {tab === 'admins' && (
          <AdminUsersTab
            admins={admins}
            onChanged={loadAllAdminData}
            notify={notify}
          />
        )}
      </div>
    </div>
  );
}
