describe('Skenario 4: Validasi Server-Side Tanggal Lampau pada Pemesanan (Defect Check INC-WN-MOD3-01)', () => {
  const uniqueId = Date.now();
  const testEmail = `defect_${uniqueId}@nganjuk.test`;
  const testPassword = 'Password123';

  before(() => {
    cy.visit('register.php');
    cy.get('input[name="nama"]').type('Tester Defect');
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[name="register"]').click();
    cy.url().should('include', 'login_user.php?registered=1');
  });

  it('SUT seharusnya menolak pemesanan tanggal lampau saat validasi HTML5 di-bypass', () => {
    cy.visit('login_user.php');
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[name="login"]').click();
    cy.url().should('include', 'index.php');
    cy.contains('Tester Defect').should('exist');

    cy.visit('booking.php?tipe=wisata');

    cy.get('#opt-wisata option').first().then(($opt) => {
      const itemId = $opt.val();
      // Kirim request POST langsung dengan tanggal lampau (tahun ini tapi sebelum hari ini)
      cy.request({
        method: 'POST',
        url: 'proses_booking.php',
        form: true,
        followRedirect: false,
        body: {
          booking: '1',
          tipe: 'wisata',
          item_id: itemId,
          tanggal_booking: '2026-01-01',
          jumlah_orang: '2',
        },
      }).then((res) => {
        // Ekspektasi bisnis: server menolak tanggal lampau (tidak boleh redirect booking_success=1)
        expect(res.headers.location || '').to.not.include('booking_success=1');
      });
    });
  });
});
