Vue.component('order-form', {
    template: '#tpl-order',

    props: {
        paket: {
            type: Array,
            required: true
        },
        ekspedisi: {
            type: Array,
            required: true
        }
    },

    data() {
        return {
            // Form pemesanan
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

            // Detail paket dipilih
            detailPaket: null,

            // Konfirmasi berhasil
            pesanBerhasil: ''
        }
    },

    // Watcher (Indikator 5, Poin 1.5)
    watch: {
        // Watcher 1: pantau paket dipilih → update total & detail
        'formData.paket'(kode) {
            this.detailPaket = this.paket.find(p => p.kode === kode) || null
            if (this.detailPaket) {
                this.formData.total = this.detailPaket.harga
            } else {
                this.formData.total = 0
            }
        },
        // Watcher 2: pantau ekspedisi dipilih
        'formData.ekspedisi'(val) {
            console.log('Ekspedisi dipilih:', val)
        }
    },

    computed: {
        // Generate nomor DO otomatis
        nomorDOBaru() {
            const tahun = new Date().getFullYear()
            const seq = this.$root.tracking.length + 1
            return `DO${tahun}-${String(seq).padStart(3, '0')}`
        },

        // Isi bahan ajar dari paket dipilih
        isiBahanAjar() {
            if (!this.detailPaket) return []
            return this.detailPaket.isi
        },

        // Format tanggal untuk ditampilkan
        tanggalFormatted() {
            if (!this.formData.tanggalKirim) return ''
            const bulan = [
                'Januari','Februari','Maret','April',
                'Mei','Juni','Juli','Agustus',
                'September','Oktober','November','Desember'
            ]
            const d = new Date(this.formData.tanggalKirim)
            return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`
        }
    },

    filters: {
        rupiah(nilai) {
            return 'Rp ' + nilai.toLocaleString('id-ID')
        }
    },

    methods: {
        // ===== RESET FORM =====
        resetForm() {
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
            this.pesanBerhasil = ''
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

        // ===== SIMPAN PEMESANAN =====
        // Keyboard Enter (Poin 1.6)
        simpan() {
            if (!this.validasi()) return

            const doBaru = {
                ...this.formData,
                noDO: this.nomorDOBaru,
                perjalanan: [{
                    waktu: new Date().toLocaleString('id-ID'),
                    keterangan: 'Pesanan diterima, menunggu proses pengiriman'
                }]
            }

            // Emit ke parent (app.js) untuk disimpan ke tracking
            this.$emit('created', doBaru)

            this.pesanBerhasil = `Pesanan ${doBaru.noDO} berhasil dibuat!`
            this.resetForm()
        }
    },

    // Saat komponen pertama dimuat
    created() {
        this.formData.noDO = this.nomorDOBaru
        this.formData.tanggalKirim = new Date().toISOString().split('T')[0]
    }
})
