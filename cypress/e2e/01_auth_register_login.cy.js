describe('Skenario 1: Registrasi dan Login Pengguna (REQ-001 & REQ-002)', () => {
  const uniqueId = Date.now();
  const testName = `Tester Cypress ${uniqueId}`;
  const testEmail = `cypress_${uniqueId}@nganjuk.test`;
  const testPassword = 'Password123';

  it('Berhasil mendaftarkan akun baru dan login ke sistem', () => {
    // 1. Buka halaman registrasi
    cy.visit('register.php');
    cy.get('input[name="nama"]').type(testName);
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[name="register"]').click();

    // Verifikasi redirect ke halaman login
    cy.url().should('include', 'login_user.php?registered=1');

    // 2. Login menggunakan akun yang baru dibuat
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type(testPassword);
    cy.get('button[name="login"]').click();

    // Verifikasi berhasil masuk ke beranda (index.php membersihkan query ?login_success=1 via replaceState)
    cy.url().should('include', 'index.php');
    cy.contains(testName).should('exist');
  });

  it('Menampilkan pesan error saat login dengan password salah', () => {
    cy.visit('login_user.php');
    cy.get('input[name="email"]').type(testEmail);
    cy.get('input[name="password"]').type('PasswordSalah999');
    cy.get('button[name="login"]').click();

    cy.get('.alert-danger').should('be.visible').and('contain', 'Password salah!');
  });
});
