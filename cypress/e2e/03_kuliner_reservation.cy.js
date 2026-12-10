describe('Skenario 3: Reservasi Meja Kuliner Non-Bayar (REQ-005)', () => {
  const uniqueId = Date.now();
  const testEmail = `kuliner_${uniqueId}@nganjuk.test`;
  const testPassword = 'Password123';

  before(() => {
    cy.visit('register.php');
    cy.get('input[name="nama"]').type('Kuliner Cypress');
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[name="register"]').click();
    cy.url().should('include', 'login_user.php?registered=1');
  });

  it('Berhasil melakukan reservasi meja kuliner dengan tarif Rp 0 dan status langsung Kursi Terpesan', () => {
    cy.visit('login_user.php');
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[name="login"]').click();
    cy.url().should('include', 'index.php');
    cy.contains('Kuliner Cypress').should('exist');

    // Buka halaman booking dengan tab kuliner
    cy.visit('booking.php?tipe=kuliner');
    cy.get('#btn-kuliner').should('have.class', 'active-kuliner');

    // Pilih tempat kuliner pertama menggunakan teks uniknya
    cy.get('#opt-kuliner option').first().then(($opt) => {
      const label = $opt.text().trim();
      cy.get('#item_id_select').select(label);
    });

    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    cy.get('input[name="tanggal_booking"]').type(tomorrow);
    cy.get('#jumlah_orang').clear().type('4');

    // Submit reservasi
    cy.get('#btn-submit').click();
    cy.url().should('include', 'booking.php?booking_success=1');

    // Verifikasi di tabel riwayat: Gratis (Rp 0) dan Kursi Terpesan
    cy.get('table tbody tr').first().within(() => {
      cy.contains('Kuliner').should('be.visible');
      cy.contains('Gratis (Rp 0)').should('be.visible');
      cy.contains('Kursi Terpesan').should('be.visible');
      cy.contains('a', 'Cetak Tiket').should('be.visible');
    });
  });
});
