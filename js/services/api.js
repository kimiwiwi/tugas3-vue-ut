const ApiService = {
    getData() {
        return fetch('./data/dataBahanAjar.json')
        .then(response => response.json())
        .catch(error => {
            console.error('Gagal memuat data:', error)
        })
    }
}