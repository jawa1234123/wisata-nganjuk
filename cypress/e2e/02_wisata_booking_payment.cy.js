describe('Skenario 2: Pemesanan Tiket Wisata & Simulasi Pembayaran (REQ-004 & REQ-007)', () => {
  const uniqueId = Date.now();
  const testEmail = `wisata_${uniqueId}@nganjuk.test`;
  const testPassword = 'Password123';

  before(() => {
    // Registrasi akun uji terlebih dahulu
    cy.visit('register.php');
    cy.get('input[name="nama"]').type('Wisatawan Cypress');
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[name="register"]').click();
    cy.url().should('include', 'login_user.php?registered=1');
  });

  it('Berhasil memesan tiket wisata dan menyelesaikan simulasi pembayaran hingga LUNAS', () => {
    // Login terlebih dahulu
    cy.visit('login_user.php');
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[name="login"]').click();
    cy.url().should('include', 'index.php');
    cy.contains('Wisatawan Cypress').should('exist');

    // Buka halaman booking
    cy.visit('booking.php?tipe=wisata');
    cy.get('#btn-wisata').should('have.class', 'active-wisata');

    // Pilih destinasi wisata pertama yang tersedia di optgroup wisata menggunakan teks uniknya
    cy.get('#opt-wisata option').first().then(($opt) => {
      const label = $opt.text().trim();
      cy.get('#item_id_select').select(label);
    });

    // Isi tanggal kunjungan besok & jumlah tiket = 2
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    cy.get('input[name="tanggal_booking"]').type(tomorrow);
    cy.get('#jumlah_orang').clear().type('2');

    // Submit pemesanan
    cy.get('#btn-submit').click();
    cy.url().should('include', 'booking.php?booking_success=1');
    cy.get('.alert-success').should('contain', 'Pemesanan Berhasil Dibuat!');

    // Klik tombol Bayar pada pesanan terbaru
    cy.get('table tbody tr').first().within(() => {
      cy.contains('Menunggu Pembayaran').should('be.visible');
      cy.contains('a', 'Bayar').click();
    });

    // Di halaman pembayaran, klik tombol Simulasikan Pembayaran Berhasil
    cy.url().should('include', 'pembayaran.php?id=');
    cy.get('button[name="bayar"]').click();

    // Verifikasi status berubah menjadi LUNAS
    cy.url().should('include', 'booking.php?payment_success=1');
    cy.get('.alert-success').should('contain', 'LUNAS');
    cy.get('table tbody tr').first().should('contain', 'Lunas');
  });
});
