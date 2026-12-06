import React, { useMemo, useState } from 'react';
import {
  Button,
  Card,
  Chip,
  Input,
  Modal,
  Table,
  TextArea,
} from '@heroui/react';
import {
  Award,
  BarChart3,
  CheckCircle2,
  Edit3,
  FileCheck,
  FlaskConical,
  Globe,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  getHomeAchievements,
  parseAchievementDisplayValue,
  resetHomeAchievements,
  saveHomeAchievements,
  type HomeAchievementIcon,
  type HomeAchievementsConfig,
  type MonthlyStatPoint,
} from '@/services/homeStatsService';

interface AchievementsTabProps {
  onLogAudit?: (action: string, target: string) => void;
}

const ICON_MAP: Record<HomeAchievementIcon, React.ReactNode> = {
  award: <Award className="w-5 h-5" />,
  fileCheck: <FileCheck className="w-5 h-5" />,
  users: <Users className="w-5 h-5" />,
  flask: <FlaskConical className="w-5 h-5" />,
};

export const AchievementsTab: React.FC<AchievementsTabProps> = ({ onLogAudit }) => {
  const [config, setConfig] = useState<HomeAchievementsConfig>(getHomeAchievements());
  const [editLang, setEditLang] = useState<'id' | 'en'>('id');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const [editingMonth, setEditingMonth] = useState<MonthlyStatPoint | null>(null);
  const [isAddingMonth, setIsAddingMonth] = useState<boolean>(false);
  const [monthForm, setMonthForm] = useState<MonthlyStatPoint>({
    id: '',
    month: '',
    certificates: 0,
    audits: 0,
    labTests: 0,
  });

  const totals = useMemo(() => {
    const sumCert = config.monthlyStats.reduce((acc, m) => acc + (Number(m.certificates) || 0), 0);
    const sumAudit = config.monthlyStats.reduce((acc, m) => acc + (Number(m.audits) || 0), 0);
    const sumLab = config.monthlyStats.reduce((acc, m) => acc + (Number(m.labTests) || 0), 0);
    const maxCert = Math.max(1, ...config.monthlyStats.map((m) => Number(m.certificates) || 0));
    return { sumCert, sumAudit, sumLab, maxCert };
  }, [config.monthlyStats]);

  const showToast = (msg: string) => {
    setSaveMessage(msg);
    setTimeout(() => setSaveMessage(null), 4000);
  };

  const handleUpdateCardValue = (idx: number, rawValue: string) => {
    const nextItems = [...config.items];
    const current = nextItems[idx];

    if (editLang === 'en') {
      nextItems[idx] = {
        ...current,
        valueEn: rawValue,
      };
    } else {
      const { numberTarget, suffix } = parseAchievementDisplayValue(rawValue);
      const shouldSyncEn = !current.valueEn || current.valueEn === current.value;
      nextItems[idx] = {
        ...current,
        value: rawValue,
        valueEn: shouldSyncEn ? rawValue : current.valueEn,
        numberTarget,
        suffix,
      };
    }
    setConfig({ ...config, items: nextItems });
  };

  const handleUpdateCardText = (
    idx: number,
    field: 'label' | 'change' | 'desc',
    value: string
  ) => {
    const nextItems = [...config.items];
    const targetKey = `${field}${editLang === 'en' ? 'En' : 'Id'}` as
      | 'labelId'
      | 'labelEn'
      | 'changeId'
      | 'changeEn'
      | 'descId'
      | 'descEn';
    nextItems[idx] = {
      ...nextItems[idx],
      [targetKey]: value,
    };
    setConfig({ ...config, items: nextItems });
  };

  const handleSaveAll = () => {
    saveHomeAchievements(config);
    showToast('Perubahan berhasil disimpan dan langsung tampil di halaman Beranda.');
    onLogAudit?.('Memperbarui capaian beranda', '4 Kartu Capaian');
  };

  const handleReset = () => {
    if (!window.confirm('Kembalikan data capaian dan statistik ke pengaturan awal?')) return;
    const def = resetHomeAchievements();
    setConfig(def);
    showToast('Data berhasil dikembalikan ke pengaturan awal.');
    onLogAudit?.('Reset capaian & statistik ke awal', 'Beranda LPH');
  };

  const handleOpenAddMonth = () => {
    setIsAddingMonth(true);
    setEditingMonth(null);
    setMonthForm({
      id: `m-${Date.now()}`,
      month: '',
      certificates: 200,
      audits: 220,
      labTests: 120,
    });
  };

  const handleOpenEditMonth = (point: MonthlyStatPoint) => {
    setIsAddingMonth(false);
    setEditingMonth(point);
    setMonthForm({ ...point });
  };

  const handleSaveMonth = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: MonthlyStatPoint = {
      id: monthForm.id || `m-${Date.now()}`,
      month: monthForm.month.trim(),
      certificates: Math.max(0, Number(monthForm.certificates) || 0),
      audits: Math.max(0, Number(monthForm.audits) || 0),
      labTests: Math.max(0, Number(monthForm.labTests) || 0),
    };
    const nextMonthly = isAddingMonth
      ? [...config.monthlyStats, cleaned]
      : config.monthlyStats.map((m) => (m.id === cleaned.id ? cleaned : m));

    const updatedConfig: HomeAchievementsConfig = {
      ...config,
      monthlyStats: nextMonthly,
    };
    setConfig(updatedConfig);
    saveHomeAchievements(updatedConfig);
    setEditingMonth(null);
    setIsAddingMonth(false);
    showToast(`Data bulan "${cleaned.month}" berhasil disimpan.`);
    onLogAudit?.(isAddingMonth ? 'Menambah data bulanan' : 'Mengubah data bulanan', cleaned.month);
  };

  const handleDeleteMonth = (point: MonthlyStatPoint) => {
    if (config.monthlyStats.length <= 1) {
      alert('Minimal harus ada 1 data bulan.');
      return;
    }
    if (!window.confirm(`Hapus data bulan ${point.month}?`)) return;
    const updatedConfig: HomeAchievementsConfig = {
      ...config,
      monthlyStats: config.monthlyStats.filter((m) => m.id !== point.id),
    };
    setConfig(updatedConfig);
    saveHomeAchievements(updatedConfig);
    showToast(`Data bulan "${point.month}" dihapus.`);
    onLogAudit?.('Menghapus data bulanan', point.month);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Ringkas & Tombol Simpan */}
      <Card className="bg-white rounded-3xl border border-[#C9A5E8]/35 shadow-xs p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-black text-[#292333] flex items-center gap-2">
              <Award className="w-5 h-5 text-[#6B18A8]" />
              <span>Capaian Beranda &amp; Statistik Layanan</span>
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 mt-1">
              Ubah angka capaian yang tampil di halaman depan website dengan mudah, lalu tekan <strong>Simpan Perubahan</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <Button
              variant="outline"
              onPress={handleReset}
              className="border-neutral-300 text-neutral-700 hover:bg-neutral-50 text-xs sm:text-sm font-bold rounded-xl px-4 py-2.5 flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Kembalikan Awal</span>
            </Button>
            <Button
              variant="primary"
              onPress={handleSaveAll}
              className="bg-[#6B18A8] hover:bg-[#58138a] text-white text-xs sm:text-sm font-bold rounded-xl px-5 py-2.5 flex items-center gap-1.5 cursor-pointer shadow-md shadow-purple-950/20"
            >
              <Save className="w-4 h-4 text-[#F5D32F]" />
              <span>Simpan Perubahan</span>
            </Button>
          </div>
        </div>

        {saveMessage && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{saveMessage}</span>
          </div>
        )}
      </Card>

      {/* 2. Edit 4 Kartu Capaian Beranda (Sederhana & Bisa Ganti Bahasa ID / EN) */}
      <Card className="bg-white rounded-3xl border border-[#C9A5E8]/35 shadow-xs p-6 space-y-5">
        <div className="border-b border-neutral-100 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h4 className="text-base font-bold text-[#292333]">
              4 Kartu Angka Capaian (Tampil di Bagian Atas Beranda)
            </h4>
            <p className="text-xs text-neutral-500 mt-0.5">
              Pilih bahasa yang ingin diedit, isi 4 kolom di setiap kartu, lalu tekan <strong>Simpan Perubahan</strong>.
            </p>
          </div>

          <div className="inline-flex items-center gap-1.5 p-1 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/45 self-start md:self-auto">
            <Globe className="w-4 h-4 text-[#6B18A8] ml-2 shrink-0" />
            <Button
              size="sm"
              variant={editLang === 'id' ? 'primary' : 'ghost'}
              onPress={() => setEditLang('id')}
              className={
                editLang === 'id'
                  ? 'bg-[#6B18A8] text-white text-xs font-bold rounded-xl px-3.5 py-1.5 cursor-pointer shadow-xs'
                  : 'text-neutral-600 hover:text-[#6B18A8] text-xs font-bold rounded-xl px-3.5 py-1.5 cursor-pointer'
              }
            >
              Bahasa Indonesia
            </Button>
            <Button
              size="sm"
              variant={editLang === 'en' ? 'primary' : 'ghost'}
              onPress={() => setEditLang('en')}
              className={
                editLang === 'en'
                  ? 'bg-[#6B18A8] text-white text-xs font-bold rounded-xl px-3.5 py-1.5 cursor-pointer shadow-xs'
                  : 'text-neutral-600 hover:text-[#6B18A8] text-xs font-bold rounded-xl px-3.5 py-1.5 cursor-pointer'
              }
            >
              English (Inggris)
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {config.items.map((item, idx) => {
            const isEnEdit = editLang === 'en';
            const cardLabel = isEnEdit ? item.labelEn : item.labelId;
            const cardChange = isEnEdit ? item.changeEn : item.changeId;
            const cardValue = isEnEdit ? (item.valueEn ?? item.value) : item.value;
            const cardDesc = isEnEdit ? item.descEn : item.descId;

            return (
              <div
                key={item.id}
                className="p-5 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/45 space-y-4"
              >
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#C9A5E8]/30">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-white text-[#6B18A8] border border-[#C9A5E8]/50 flex items-center justify-center">
                      {ICON_MAP[item.icon]}
                    </div>
                    <span className="text-sm font-black text-[#4B0D78]">
                      Kartu {idx + 1}: {cardLabel}
                    </span>
                  </div>
                  <Chip size="sm" className="bg-[#FFF7D1] text-[#713f12] border border-[#F5D32F] font-bold text-[11px]">
                    {cardChange}
                  </Chip>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-neutral-700 block mb-1">
                      {isEnEdit ? 'Angka / Teks Besar (EN)' : 'Angka / Teks Besar'}
                    </label>
                    <Input
                      value={cardValue}
                      onChange={(e) => handleUpdateCardValue(idx, e.target.value)}
                      placeholder={isEnEdit ? 'Contoh: 8+ atau Official Lab' : 'Contoh: 8+ atau 1.000+'}
                      className="w-full text-sm font-black bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-neutral-700 block mb-1">
                      {isEnEdit ? 'Label Kuning Pojok Kanan (EN)' : 'Label Kuning (Pojok Kanan)'}
                    </label>
                    <Input
                      value={cardChange}
                      onChange={(e) => handleUpdateCardText(idx, 'change', e.target.value)}
                      placeholder={isEnEdit ? 'Contoh: Since 2016' : 'Contoh: Sejak 2016'}
                      className="w-full text-sm bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">
                    {isEnEdit ? 'Judul Kartu (EN)' : 'Judul Kartu'}
                  </label>
                  <Input
                    value={cardLabel}
                    onChange={(e) => handleUpdateCardText(idx, 'label', e.target.value)}
                    className="w-full text-sm font-semibold bg-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-neutral-700 block mb-1">
                    {isEnEdit ? 'Keterangan Singkat (EN)' : 'Keterangan Singkat'}
                  </label>
                  <TextArea
                    rows={2}
                    value={cardDesc}
                    onChange={(e) => handleUpdateCardText(idx, 'desc', e.target.value)}
                    className="w-full text-xs sm:text-sm bg-white"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 3. Statistik Layanan Ringkas + Grafik */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: 'Total Sertifikat Terbit',
            value: totals.sumCert.toLocaleString('id-ID'),
            desc: `Dari ${config.monthlyStats.length} bulan terakhir`,
            icon: FileCheck,
          },
          {
            title: 'Total Pemeriksaan Lapangan',
            value: totals.sumAudit.toLocaleString('id-ID'),
            desc: 'Pemeriksaan pabrik & tempat usaha',
            icon: TrendingUp,
          },
          {
            title: 'Total Pengujian Lab',
            value: totals.sumLab.toLocaleString('id-ID'),
            desc: 'Uji bahan pangan & minuman',
            icon: FlaskConical,
          },
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card key={idx} className="bg-white rounded-3xl border border-[#C9A5E8]/35 shadow-xs p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-500 uppercase">{stat.title}</span>
                <div className="w-9 h-9 rounded-xl bg-[#FAF7FD] text-[#6B18A8] flex items-center justify-center">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-black text-[#292333]">{stat.value}</div>
              <p className="text-xs text-neutral-500">{stat.desc}</p>
            </Card>
          );
        })}
      </div>

      {/* Grafik & Tabel Data Bulanan */}
      <Card className="bg-white rounded-3xl border border-[#C9A5E8]/35 shadow-xs p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-base font-bold text-[#292333] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#6B18A8]" />
              <span>Grafik &amp; Catatan Sertifikat Bulanan</span>
            </h4>
            <p className="text-xs text-neutral-500 mt-0.5">
              Catat jumlah sertifikat, audit, dan uji lab tiap bulan untuk memantau perkembangan layanan.
            </p>
          </div>
          <Button
            variant="primary"
            onPress={handleOpenAddMonth}
            className="bg-[#6B18A8] hover:bg-[#58138a] text-white text-xs sm:text-sm font-bold rounded-xl px-4 py-2 flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#F5D32F]" />
            <span>Tambah Data Bulan</span>
          </Button>
        </div>

        {/* Simple Single-Metric Chart */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF7FD] border border-[#C9A5E8]/30">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 sm:gap-5 items-end h-44 pt-4">
            {config.monthlyStats.map((point) => {
              const val = Number(point.certificates) || 0;
              const pct = Math.max(10, Math.round((val / totals.maxCert) * 100));
              return (
                <div key={point.id} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-xs font-mono font-black text-[#4B0D78]">{val}</span>
                  <div className="w-full max-w-[44px] flex-1 flex items-end bg-white rounded-xl p-1 border border-[#C9A5E8]/30">
                    <div
                      style={{ height: `${pct}%` }}
                      className="w-full rounded-lg bg-gradient-to-t from-[#6B18A8] to-[#9333EA]"
                    />
                  </div>
                  <span className="text-xs font-bold text-neutral-700">{point.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Simple Table */}
        <Table variant="secondary" className="w-full">
          <Table.ScrollContainer className="w-full overflow-x-auto">
            <Table.Content aria-label="Tabel Data Bulanan">
              <Table.Header>
                <Table.Column isRowHeader>Bulan</Table.Column>
                <Table.Column>Sertifikat Terbit</Table.Column>
                <Table.Column>Pemeriksaan Lapangan</Table.Column>
                <Table.Column>Uji Lab</Table.Column>
                <Table.Column className="text-right">Aksi</Table.Column>
              </Table.Header>
              <Table.Body>
                {config.monthlyStats.map((point) => (
                  <Table.Row key={point.id} className="border-b border-neutral-100 hover:bg-[#FAF7FD]/50">
                    <Table.Cell className="font-bold text-sm text-[#292333]">{point.month}</Table.Cell>
                    <Table.Cell className="font-mono text-sm font-bold text-[#6B18A8]">
                      {point.certificates}
                    </Table.Cell>
                    <Table.Cell className="font-mono text-sm text-neutral-700">
                      {point.audits}
                    </Table.Cell>
                    <Table.Cell className="font-mono text-sm text-emerald-700">
                      {point.labTests}
                    </Table.Cell>
                    <Table.Cell className="text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onPress={() => handleOpenEditMonth(point)}
                          className="border-[#C9A5E8] text-[#6B18A8] text-xs font-bold px-3 py-1 rounded-xl cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onPress={() => handleDeleteMonth(point)}
                          className="border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold px-2.5 py-1 rounded-xl cursor-pointer"
                          aria-label={`Hapus ${point.month}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      </Card>

      {/* Modal Add / Edit Monthly Stat */}
      <Modal.Backdrop
        isOpen={isAddingMonth || !!editingMonth}
        onOpenChange={(open) => {
          if (!open) {
            setIsAddingMonth(false);
            setEditingMonth(null);
          }
        }}
      >
        <Modal.Container placement="center">
          <Modal.Dialog className="w-[95vw] sm:max-w-md max-h-[90vh] flex flex-col p-0 overflow-hidden rounded-3xl bg-white border border-[#C9A5E8]/40 shadow-2xl">
            <Modal.CloseTrigger />
            <form onSubmit={handleSaveMonth} className="flex flex-col">
              <Modal.Header className="p-5 bg-gradient-to-r from-[#FAF7FD] to-white border-b border-[#C9A5E8]/30">
                <Modal.Heading className="text-base font-black text-[#292333]">
                  {isAddingMonth ? 'Tambah Data Bulan' : `Edit Data: ${editingMonth?.month}`}
                </Modal.Heading>
              </Modal.Header>
              <Modal.Body className="p-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">Nama Bulan</label>
                  <Input
                    value={monthForm.month}
                    onChange={(e) => setMonthForm({ ...monthForm, month: e.target.value })}
                    placeholder="Contoh: Jan"
                    required
                    className="w-full text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">Sertifikat</label>
                    <Input
                      type="number"
                      value={String(monthForm.certificates)}
                      onChange={(e) => setMonthForm({ ...monthForm, certificates: Number(e.target.value) })}
                      required
                      className="w-full text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">Audit</label>
                    <Input
                      type="number"
                      value={String(monthForm.audits)}
                      onChange={(e) => setMonthForm({ ...monthForm, audits: Number(e.target.value) })}
                      required
                      className="w-full text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-neutral-700 mb-1">Uji Lab</label>
                    <Input
                      type="number"
                      value={String(monthForm.labTests)}
                      onChange={(e) => setMonthForm({ ...monthForm, labTests: Number(e.target.value) })}
                      required
                      className="w-full text-sm font-mono"
                    />
                  </div>
                </div>
              </Modal.Body>
              <Modal.Footer className="p-5 bg-[#FAF7FD] border-t border-[#C9A5E8]/30 flex justify-end gap-2">
                <Button variant="secondary" slot="close" className="text-xs font-bold rounded-xl px-4 py-2 cursor-pointer">
                  Batal
                </Button>
                <Button type="submit" variant="primary" className="bg-[#6B18A8] text-white text-xs font-bold rounded-xl px-5 py-2 cursor-pointer">
                  Simpan
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
};

export default AchievementsTab;
