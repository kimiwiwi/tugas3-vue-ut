Vue.component('do-tracking', {
            template: '#tpl-tracking',

            props: {
                data: {
                    type: Array,
                    required: true
                }
            },

            data() {
                return {
                    //Data tracking lokal
                    trackingLokal: [],

                    //Pencarian
                    keyword:'',
                    hasilCari: null,
                    pesanCari: '',

                    //Form DO baru
                    formTampil: false,
                    formData: {
                        noDO: '',
                        nim: '',
                        nama: '',
                        ekspedisi: '',
                        paket: '',
                        tanggalKirim: '',
                        total: 0,
                        status: 'Diproses',
                        perjalanan: []
                    },
                    errors: {},

                    //Form tambah progress
                    progressTampil: false,
                    progressData: {
                        keterangan: ''
                    },
                    progressTarget: null,

                    //Detail paket yang dipilih
                    detailPaket: null
                }
            },

            //Watcher 
            watch: {
                //watcher 1 pantau perubahan data dari parent
                data(newVal) {
                    this.trackingLokal = [...newVal]
                },

                //Watcher 2: pantau paket dipilih, tampilkan detail)
                'formData.paket' (kode) {
                    const paketList = this.$root.paket
                    this.detailPaket = paketList.find(p =>p.kode === kode) || null
                    if (this.detailPaket) {
                        this.formData.total = this.detailPaket.harga

                    }
                }
            },

    computed: {
        // Generate nomor DO otomatis
        // Memenuhi soal: Nomor DO = DO + Tahun + Sequence
        nomorDOBaru() {
            const tahun = new Date().getFullYear()
            const seq = this.trackingLokal.length + 1
            return `DO${tahun}-${String(seq).padStart(3, '0')}`
        },

        // Isi bahan ajar dari paket yang dipilih
        isiBahanAjar() {
            if (!this.detailPaket) return []
            return this.detailPaket.isi
        }
    },

    filters: {
        // Format tanggal: 25 Agustus 2025
        // Memenuhi soal: format tanggal (Indikator 7)
        formatTanggal(nilai) {
            if (!nilai) return ''
            const bulan = [
                'Januari','Februari','Maret','April',
                'Mei','Juni','Juli','Agustus',
                'September','Oktober','November','Desember'
            ]
            const d = new Date(nilai)
            return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`
        },
        // Format rupiah
        rupiah(nilai) {
            return 'Rp ' + nilai.toLocaleString('id-ID')
        }
    },

    methods: {
        // ===== PENCARIAN =====
        // Memenuhi soal: cari berdasarkan noDO atau NIM
        cari() {
            if (!this.keyword.trim()) {
                this.hasilCari = null
                this.pesanCari = ''
                return
            }
            const hasil = this.trackingLokal.filter(t =>
                t.noDO.toLowerCase().includes(this.keyword.toLowerCase()) ||
                t.nim.includes(this.keyword)
            )
            if (hasil.length > 0) {
                this.hasilCari = hasil
                this.pesanCari = ''
            } else {
                this.hasilCari = []
                this.pesanCari = 'Data tidak ditemukan'
            }
        },

        // Keyboard Enter untuk submit pencarian (Poin 1.6)
        handleKeyword(e) {
            if (e.key === 'Enter') this.cari()
            // Keyboard Esc untuk reset pencarian (Poin 1.6)
            if (e.key === 'Escape') this.resetCari()
        },

        resetCari() {
            this.keyword = ''
            this.hasilCari = null
            this.pesanCari = ''
        },

        // ===== FORM DO BARU =====
        bukaTambah() {
            this.formData = {
                noDO: this.nomorDOBaru,
                nim: '',
                nama: '',
                ekspedisi: '',
                paket: '',
                tanggalKirim: new Date().toISOString().split('T')[0],
                total: 0,
                status: 'Diproses',
                perjalanan: []
            }
            this.detailPaket = null
            this.errors = {}
            this.formTampil = true
        },

        tutupForm() {
            this.formTampil = false
            this.errors = {}
            this.detailPaket = null
        },

        // ===== VALIDASI =====
        validasi() {
            this.errors = {}
            if (!this.formData.nim) this.errors.nim = 'NIM wajib diisi'
            if (!this.formData.nama) this.errors.nama = 'Nama wajib diisi'
            if (!this.formData.ekspedisi) this.errors.ekspedisi = 'Ekspedisi wajib dipilih'
            if (!this.formData.paket) this.errors.paket = 'Paket wajib dipilih'
            if (!this.formData.tanggalKirim) this.errors.tanggalKirim = 'Tanggal kirim wajib diisi'
            return Object.keys(this.errors).length === 0
        },

        // ===== SIMPAN DO BARU =====
        // Keyboard Enter (Poin 1.6)
        simpan() {
            if (!this.validasi()) return
            const doBaru = {
                ...this.formData,
                perjalanan: [{
                    waktu: new Date().toLocaleString('id-ID'),
                    keterangan: 'DO dibuat, menunggu proses pengiriman'
                }]
            }
            this.trackingLokal.push(doBaru)
            this.$emit('created', doBaru)
            this.tutupForm()
        },

        // ===== TAMBAH PROGRESS =====
        bukaProgress(item) {
            this.progressTarget = item
            this.progressData = { keterangan: '' }
            this.progressTampil = true
        },

        tutupProgress() {
            this.progressTampil = false
            this.progressTarget = null
        },

        simpanProgress() {
            if (!this.progressData.keterangan.trim()) return
            this.progressTarget.perjalanan.push({
                waktu: new Date().toLocaleString('id-ID'),
                keterangan: this.progressData.keterangan
            })
            this.tutupProgress()
        }
    },

    created() {
        this.trackingLokal = [...this.data]
    }
})





        