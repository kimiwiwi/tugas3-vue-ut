var app = new Vue({
    el: '#app',
    data: {
        tab: 'stok',
        stok: [],
        tracking: [],
        paket: [],
        pengirimanList: []
    },

    methods: {
        handleNewDO(do_baru) {
            this.tracking.push(do_baru)
        }
    },
    created() {
        ApiService.getData().then(data => {
            this.stok = data.stok
            this.tracking = data.tracking
            this.paket = data.paket
            this.pengirimanList = data.pengirimanList
        })
    }

})