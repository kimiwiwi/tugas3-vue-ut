Vue.component('app-modal', {
    template: '#tpl-modal',
    data() {
        return {
            tampil: false,
            itemDipilih: null,
            onKonfirmasi: null
        }
    },
    methods: {
        // Dipanggil dari parent untuk menampilkan modal
        tampilkan(item, callback) {
            this.itemDipilih = item
            this.onKonfirmasi = callback
            this.tampil = true
        },
        // Ketika user klik tombol Ya, Hapus
        konfirmasi() {
            if (this.onKonfirmasi) {
                this.onKonfirmasi(this.itemDipilih)
            }
            this.tutup()
        },
        // Ketika user klik tombol "Batal"
        tutup() {
            this.tampil = false
            this.itemDipilih = null
            this.onKonfirmasi = null
        }
    }
})