/*
 ============================================================
 BOBOT AHP (GLOBAL PRIORITY) - PRESISI TINGGI 6 DESIMAL
 Disusun sedemikian rupa agar penjumlahan maksimal = 1.000000
 ============================================================
*/
const weights = {
    jaminan: { 
        baik: 0.416212, cukup: 0.208106, kurang: 0.104053, buruk: 0.052026 
    },
    lamaPinjam: { 
        baik: 0.261788, cukup: 0.105223, kurang: 0.055068, buruk: 0.030293 
    },
    kegunaan: { 
        baik: 0.161050, cukup: 0.086774, kurang: 0.043387, buruk: 0.023597 
    },
    pengeluaran: { 
        baik: 0.098573, cukup: 0.054505, kurang: 0.019901, buruk: 0.011251 
    },
    pendapatan: { 
        baik: 0.062377, cukup: 0.032961, kurang: 0.017309, buruk: 0.006821 
    }
};

const THRESHOLD = 0.65; // Syarat diterima minimal 65% (0.65)
let altCounter = 0; 

// Fungsi Render Form Kosong
function addAlternative() {
    altCounter++;
    const container = document.getElementById('alternatives-container');
    
    const html = `
        <div class="kandidat-card" id="card-${altCounter}">
            <div class="card-header">
                <h3>Data Nasabah #${altCounter}</h3>
                ${altCounter > 1 ? `<button type="button" class="btn-hapus" onclick="removeAlternative(${altCounter})">Hapus</button>` : ''}
            </div>
            <div class="form-grid">
                <div class="form-group full-width">
                    <label>Nama Nasabah / Alternatif</label>
                    <input type="text" name="nama[]" placeholder="Masukkan nama nasabah..." required autocomplete="off">
                </div>
                <div class="form-group">
                    <label>Kriteria Jaminan</label>
                    <select name="jaminan[]" required>
                        <option value="" disabled selected>Pilih Penilaian...</option>
                        <option value="baik">Baik</option><option value="cukup">Cukup</option>
                        <option value="kurang">Kurang</option><option value="buruk">Buruk</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Kriteria Lama Pinjam</label>
                    <select name="lamaPinjam[]" required>
                        <option value="" disabled selected>Pilih Penilaian...</option>
                        <option value="baik">Baik</option><option value="cukup">Cukup</option>
                        <option value="kurang">Kurang</option><option value="buruk">Buruk</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Kriteria Kegunaan</label>
                    <select name="kegunaan[]" required>
                        <option value="" disabled selected>Pilih Penilaian...</option>
                        <option value="baik">Baik</option><option value="cukup">Cukup</option>
                        <option value="kurang">Kurang</option><option value="buruk">Buruk</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Kriteria Pengeluaran</label>
                    <select name="pengeluaran[]" required>
                        <option value="" disabled selected>Pilih Penilaian...</option>
                        <option value="baik">Baik</option><option value="cukup">Cukup</option>
                        <option value="kurang">Kurang</option><option value="buruk">Buruk</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Kriteria Pendapatan</label>
                    <select name="pendapatan[]" required>
                        <option value="" disabled selected>Pilih Penilaian...</option>
                        <option value="baik">Baik</option><option value="cukup">Cukup</option>
                        <option value="kurang">Kurang</option><option value="buruk">Buruk</option>
                    </select>
                </div>
            </div>
        </div>
    `;
    container.insertAdjacentHTML('beforeend', html);
}

// Fungsi Hapus Form
function removeAlternative(id) {
    const card = document.getElementById(`card-${id}`);
    if(card) {
        card.style.opacity = '0';
        setTimeout(() => card.remove(), 200);
    }
}

// Load form pertama kali website dibuka
window.onload = () => { addAlternative(); };

// Proses Submit (Hitung dan Ranking)
document.getElementById('spkForm').addEventListener('submit', function(e) {
    e.preventDefault(); 

    const names = document.getElementsByName('nama[]');
    const jaminans = document.getElementsByName('jaminan[]');
    const lamas = document.getElementsByName('lamaPinjam[]');
    const kegunaans = document.getElementsByName('kegunaan[]');
    const pengeluarans = document.getElementsByName('pengeluaran[]');
    const pendapatans = document.getElementsByName('pendapatan[]');

    let results = [];

    // Tarik data dan kalkulasi
    for(let i = 0; i < names.length; i++) {
        let n = names[i].value.trim();
        let j = jaminans[i].value;
        let l = lamas[i].value;
        let k = kegunaans[i].value;
        let p = pengeluarans[i].value;
        let pd = pendapatans[i].value;

        // Penjumlahan skor metode AHP
        let score = weights.jaminan[j] + 
                    weights.lamaPinjam[l] + 
                    weights.kegunaan[k] + 
                    weights.pengeluaran[p] + 
                    weights.pendapatan[pd];
        
        let rawPercent = score * 100;
        let finalPercent = rawPercent > 99.99 ? "100" : rawPercent.toFixed(2);
        let finalScore = score > 0.9999 ? "1.0000" : score.toFixed(4);

        results.push({
            nama: n,
            skor: parseFloat(score),
            tampilSkor: finalScore,
            persentase: finalPercent
        });
    }

    // Urutkan array dari skor terbesar ke terkecil
    results.sort((a, b) => b.skor - a.skor);

    // Cetak Ke Tabel UI
    const tbody = document.getElementById('resultBody');
    tbody.innerHTML = ''; 

    results.forEach((res, index) => {
        let isDiterima = res.skor >= THRESHOLD;
        let status = isDiterima ? '<span class="badge bg-success">Diterima</span>' : '<span class="badge bg-danger">Ditolak</span>';
        let rankClass = index === 0 ? 'rank-1' : ''; 
        let rankNum = index === 0 ? '🏆 #1' : `#${index + 1}`;

        let tr = `
            <tr class="${rankClass}">
                <td><strong>${rankNum}</strong></td>
                <td style="font-weight: 500;">${res.nama}</td>
                <td>${res.tampilSkor}</td>
                <td><strong>${res.persentase}%</strong></td>
                <td>${status}</td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', tr);
    });

    const resultSection = document.getElementById('resultSection');
    resultSection.style.display = 'block';
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
});