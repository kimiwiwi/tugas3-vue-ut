Vue.component('ba-stock-table', {
    template: '#tpl-stock',
    props: {
        items: {
            type: Array,
            required: true
        }
    },

    data() {
        return {
            stokLokal: [],
            filterUpbjj: '',
            filterKategori: '',
            filterReorder: false,
            filterKosong: false,

            sortField: '',
            sortAsc: true,

            formTampil: false,
            formMode: 'tambah',
            formData: {
                kode: '',
                judul: '',
                kategori: '',
                upbjj: '',
                lokasiRak: '',
                harga: 0,
                qty: 0,
                safety: 0,
                catatanHTML: ''
            },

            // Tooltip catatan
            tooltipTampil: false,
            tooltipKonten: '',
            tooltipX: 0,
            tooltipY: 0,

            // Daftar piilihan
            upbjjList: ['Jakarta', 'Surabaya', 'Makassar', 'Padang', 'Denpasar'],
            kategoriList: ['MK Wajib', 'MK Pilihan', 'Praktikum', 'Problem-Based'],

            //Pesan error Validasi
            errors: {}
        }
    },

    //Wacher
    watch: {
        //Watcher 1: pantau perubahan items dari parent
        items(newVal) {
            this.stokLokal = newVal.map(item => ({ ...item }))
        },
        //Watcher 2: reset filterKategori saat filterUpbjj berubah
        filterUpbjj() {
            this.filterKategori = ''
        }
    },

    computed: {
        //Filter dependent: kategori hanya muncul jika upbjj dipilih
        kategoriTersedia() {
            if (!this.filterUpbjj) return []
            const hasil = this.stokLokal
                .filter(i => i.upbjj === this.filterUpbjj)
                .map(i => i.kategori)
            return [...new Set(hasil)]
        },

        //Data setelah difilter dan disort
        stokTerfilter() {
            let data = [...this.stokLokal]

            //fILTER upbjj
            if (this.filterUpbjj) {
                data = data.filter(i => i.upbjj === this.filterUpbjj)
            }

            //Filter kategori
            if (this.filterKategori) {
                data = data.filter(i => i.kategori === this.filterKategori)
            }

            //Filter reorder (qty < safety)
            if (this.filterReorder) {
                data = data.filter(i => i.qty < i.safety)
            }

            //Sort
            if (this.sortField) {
                data.sort((a, b) => {
                    let valA = a[this.sortField]
                    let valB = b[this.sortField]
                    if (typeof valA === 'string') valA = valA.toLowerCase()
                    if (typeof valB === 'string') valB = valB.toLowerCase()
                    if (valA < valB) return this.sortAsc ? -1 : 1
                    if (valA > valB) return this.sortAsc ? 1 : -1
                    return 0
                })
            }

            return data
        }
    },

    //Filter Vue untuk formatting
    filters: {
        rupiah(nilai) {
            return 'Rp ' + nilai.toLocaleString('id-ID')
        },
        buah(nilai) {
            return nilai + ' buah'
        }
    },

    methods:{
        //Tooltip
        // Mouse event hover untuk catatan
        tampilTooltip(event, html) {
            this.tooltipKonten = html
            this.tooltipX = event.clientX + 10
            this.tooltipY = event.clientY + 10
            this.tooltipTampil = true
        },
        sembunyiTooltip() {
            this.tooltipTampil = false
        },

        //sort
        aturSort(field) {
            if (this.sortField === field) {
                this.sortAsc = !this.sortAsc
            }else {
                this.sortField = field
                this.sortAsc = true
            }
        },

        //Reset Filter
        resetFilter() {
            this.filterUpbjj = ''
            this.filterKategori = ''
            this.filterReorder = false
            this.filterKosong = false
            this.sortField = ''
            this.sortAsc = true
        },

        //Form
        bukaTambah() {
            this.formMode = 'tambah'
            this.formData = {
                kode: '', judul: '', kategori: '',
                upbjj: '', lokasiRak: '', harga: 0,
                qty: 0, safety: 0, catatanHTML: ''
            }
            this.errors = {}
            this.formTampil = true
        },
        bukaEdit(item) {
            this.formMode = 'edit'
            this.formData = { ...item }
            this.errors = {}
            this.formTampil = true
        },
        tutupForm() {
            this.formTampil = false
            this.errors = {}
        },
        //Validasi
        validasi() {
            this.errors = {}
            if (!this.formData.kode) this.errors.kode = 'Kode wajib diisi'
            if (!this.formData.judul) this.errors.judul = 'Judul wajib diisi'
            if (!this.formData.kategori) this.errors.kategori = 'Kategori wajib dipilih'
            if (!this.formData.upbjj) this.errors.upbjj = 'UT-Daerah wajib dipilih'
            if (!this.formData.lokasiRak) this.errors.lokasiRak = 'Lokasi rak wajib diisi'
            if (this.formData.harga <= 0) this.errors.harga = 'Harga harus lebih dari 0'
            if (this.formData.qty < 0) this.errors.qty = 'Qty tidak boleh negatif'
            if (this.formData.safety < 0) this.errors.safety = 'Safety tidak boleh negatif'
            return Object.keys(this.errors).length === 0
        },
        //Simpan (Enter trigger)
        //Keyboard event
        simpan() {
            if (!this.validasi()) return

            if (this.formMode === 'tambah') {
                this.stokLokal.push({ ...this.formData })
            }else {
                const idx = this.stokLokal.findIndex(i => i.kode === this.formData.kode)
                if (idx !== -1) {
                    this.stokLokal.splice(idx, 1, { ...this.formData})
                }
            }
            this.tutupForm()
        },
        //Hapus
        //Pakai app-modal untuk konfirmasi
        hapus(item) {
            this.$root.$refs.modal.tampilkan(item, (itemDihapus) => {
                const idx = this.stokLokal.findIndex(i => i.kode ===itemDihapus.kode)
                if (idx !== -1) this.stokLokal.splice(idx, 1)
            })
        }
    },
    //Saat komponen pertama dimuat
    created() {
        this.stokLokal = this.items.map(item => ({ ...item }))
    }

})