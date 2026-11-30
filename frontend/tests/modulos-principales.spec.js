import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = "https://jolly-cliff-005bd731e.5.azurestaticapps.net";
const API_URL = "https://adopta-api-hagrcpb2ebhseyfy.eastus-01.azurewebsites.net";

const CREDENCIALES = {
  organizacion: {
    email: "carlos.ramirezjoquin12@gmail.com",
    password: "Carlos1234#",
  },
  admin: {
    email: "admin@adopta.com",
    password: "Adopta123*",
  },
};

const LOG_DIR = path.resolve("./tests/logs");
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });

const fechaLocal = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10);

const LOG_FILE = path.join(LOG_DIR, `pruebas-${fechaLocal}.txt`);

// Imagen mínima temporal para el alta de mascota
const IMG_PRUEBA = path.join(LOG_DIR, "mascota-test.png");
if (!fs.existsSync(IMG_PRUEBA)) {
  const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  fs.writeFileSync(IMG_PRUEBA, Buffer.from(pngBase64, "base64"));
}

function registrarLog(quien, modulo, que, duracionMs, estado, detalle = "") {
  const ahora = new Date();
  const offsetMin = ahora.getTimezoneOffset();
  const local = new Date(ahora.getTime() - offsetMin * 60000);

  const timestamp = local.toISOString().slice(0, -1) + "-06:00";
  const resultado = `${estado} | Tiempo=${duracionMs}ms${detalle ? ` | ${detalle}` : ""}`;
  const linea = `Timestamp=${timestamp} | Quien=${quien} | Modulo=${modulo} | Que=${que} | Resultado=${resultado}\n`;
  fs.appendFileSync(LOG_FILE, linea, "utf8");
}

async function iniciarSesionComo(page, usuario) {
  await page.goto(`${BASE_URL}/login`);
  await page.getByRole("textbox", { name: /Correo Electrónico/i }).fill(usuario.email);
  await page.getByRole("textbox", { name: /^Contraseña$/i }).fill(usuario.password);

  const esperarLogin = page.waitForResponse(
    (res) => res.url().includes("/auth/login") && res.status() === 200,
    { timeout: 25000 }
  );

  await page.getByRole("button", { name: /Iniciar Sesión/i }).click();
  await esperarLogin;
  await expect(page).not.toHaveURL(/login/, { timeout: 25000 });
}

test.describe.serial("Adopta+ | Trazabilidad Funcional Completa (Organización + Admin + CRUD)", () => {
  const nombreMascotaCrud = `Max-QA-${Date.now().toString().slice(-5)}`;
  const nombreMascotaEditado = `${nombreMascotaCrud}-Editado`;

  // =========================================================================
  // BLOQUE 1: ROL ORGANIZACIÓN + CRUD COMPLETO DE MASCOTAS
  // =========================================================================

  test("1. [Organización] Log in y persistencia de sesión", async ({ page }) => {
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.organizacion);

    await page.reload();
    await expect(page).not.toHaveURL(/login/, { timeout: 15000 });

    registrarLog(
      CREDENCIALES.organizacion.email,
      "MODULO-AUTH",
      "Log in (Rol Organización) y persistencia de sesión",
      Date.now() - inicio,
      "PASS"
    );
  });

  test("2. [CRUD - CREATE] Alta de nueva mascota con transacción en BD", async ({ page }) => {
    test.setTimeout(60000);
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.organizacion);

    await page.getByRole("link", { name: /mascotas/i }).first().click();

    const btnNueva = page.getByRole("link", { name: /\+ Nueva mascota/i });
    await expect(btnNueva).toBeVisible({ timeout: 15000 });
    await btnNueva.click();

    await page.getByRole("textbox", { name: /^Nombre/i }).fill(nombreMascotaCrud);
    await page.getByRole("combobox", { name: /^Especie/i }).selectOption("Perro");
    await page.getByRole("combobox", { name: /^Raza/i }).fill("Mestizo");
    await page.getByRole("combobox", { name: /^Sexo/i }).selectOption("Macho");
    await page.getByRole("combobox", { name: /^Tamaño/i }).selectOption("Mediano");
    await page.getByRole("combobox", { name: /^Edad/i }).selectOption("2 años");
    await page.getByRole("textbox", { name: /^Descripción/i }).fill(
      "Registro automatizado de prueba CRUD para validación de transacción."
    );

    const inputFoto = page.locator('input[type="file"]').first();
    await inputFoto.setInputFiles(IMG_PRUEBA);

    const esperarPost = page.waitForResponse(
      (res) => res.url().includes("/api/") && res.url().toLowerCase().includes("mascota") && res.request().method() === "POST",
      { timeout: 25000 }
    );

    await page.getByRole("button", { name: /Guardar mascota/i }).click();
    const resPost = await esperarPost;

    expect(resPost.status()).toBeLessThan(300);
    registrarLog(
      CREDENCIALES.organizacion.email,
      "MODULO-MASCOTAS",
      `CRUD [CREATE]: Alta de mascota '${nombreMascotaCrud}'`,
      Date.now() - inicio,
      "PASS",
      `HTTP=${resPost.status()}`
    );
  });

  test("3. [CRUD - READ] Consulta de inventario y verificación de mascota creada", async ({ page }) => {
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.organizacion);

    const esperarGet = page.waitForResponse(
      (res) => res.url().includes("/api/") && res.url().toLowerCase().includes("mascota") && res.request().method() === "GET" && res.status() === 200,
      { timeout: 20000 }
    );

    await page.getByRole("link", { name: /mascotas/i }).first().click();
    const resGet = await esperarGet;

    await expect(page.getByText(nombreMascotaCrud).first()).toBeVisible({ timeout: 15000 });

    registrarLog(
      CREDENCIALES.organizacion.email,
      "MODULO-MASCOTAS",
      `CRUD [READ]: Consulta en catálogo y localización de '${nombreMascotaCrud}'`,
      Date.now() - inicio,
      "PASS",
      `HTTP=${resGet.status()}`
    );
  });

  test("4. [CRUD - UPDATE] Edición y actualización de datos de mascota", async ({ page }) => {
    test.setTimeout(60000);
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.organizacion);

    await page.getByRole("link", { name: /mascotas/i }).first().click();
    const tarjetaMascota = page.locator("article").filter({ hasText: nombreMascotaCrud }).first();
    await expect(tarjetaMascota).toBeVisible({ timeout: 15000 });
    await tarjetaMascota.getByRole("link", { name: /Ver detalle/i }).click();

    await page.getByRole("link", { name: /Editar información/i }).click();

    const inputNombre = page.getByRole("textbox", { name: /^Nombre/i }).first();
    await inputNombre.clear();
    await inputNombre.fill(nombreMascotaEditado);

    const esperarPut = page.waitForResponse(
      (res) => res.url().includes("/api/") && res.url().toLowerCase().includes("mascota") && ["PUT", "PATCH"].includes(res.request().method()),
      { timeout: 25000 }
    );

    await page.getByRole("button", { name: /guardar/i }).last().click();
    const resPut = await esperarPut;

    expect(resPut.status()).toBeLessThan(300);
    await expect(page.getByText(nombreMascotaEditado).first()).toBeVisible({ timeout: 15000 });

    registrarLog(
      CREDENCIALES.organizacion.email,
      "MODULO-MASCOTAS",
      `CRUD [UPDATE]: Actualización de nombre a '${nombreMascotaEditado}'`,
      Date.now() - inicio,
      "PASS",
      `HTTP=${resPut.status()}`
    );
  });

  test("5. [CRUD - DELETE] Eliminación / Baja lógica de mascota de prueba", async ({ page }) => {
    test.setTimeout(60000);
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.organizacion);

    await page.getByRole("link", { name: /mascotas/i }).first().click();
    const tarjetaEditada = page.locator("article").filter({ hasText: nombreMascotaEditado }).first();
    await expect(tarjetaEditada).toBeVisible({ timeout: 15000 });
    await tarjetaEditada.getByRole("link", { name: /Ver detalle/i }).click();

    // Captura cualquier mutación exitosa en /api/ sin acoplarse a un verbo HTTP específico
    const esperarDelete = page.waitForResponse(
      (res) => res.url().includes("/api/") && !["GET", "OPTIONS"].includes(res.request().method()) && res.status() < 300,
      { timeout: 20000 }
    );

    await page.getByRole("button", { name: /eliminar|baja|borrar/i }).first().click();

    const btnConfirmar = page.getByRole("button", { name: /confirmar|sí|eliminar/i }).last();
    if (await btnConfirmar.isVisible({ timeout: 3000 }).catch(() => false)) {
      await btnConfirmar.click();
    }

    const resDelete = await esperarDelete;
    await expect(page.getByRole("status")).toContainText(/se eliminó/i, { timeout: 15000 });
    await expect(page.locator("article").filter({ hasText: nombreMascotaEditado })).toBeHidden({ timeout: 10000 });

    registrarLog(
      CREDENCIALES.organizacion.email,
      "MODULO-MASCOTAS",
      `CRUD [DELETE]: Eliminación de registro de prueba '${nombreMascotaEditado}'`,
      Date.now() - inicio,
      "PASS",
      `HTTP=${resDelete.status()}`
    );
  });

  test("6. [Organización] Operativa: Revisión de solicitudes y documentos adjuntos", async ({ page }) => {
    test.setTimeout(60000);
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.organizacion);

    await page.getByRole("link", { name: /Solicitudes de adopción/i }).click();
    await page.getByRole("link", { name: /^Detalle$/i }).first().click();

    const btnVerDocs = page.getByRole("button", { name: /Ver Documentos/i });
    await expect(btnVerDocs).toBeVisible({ timeout: 15000 });
    await btnVerDocs.click();

    const modalDocs = page.getByRole("dialog", { name: /Documentos adjuntos/i });
    await expect(modalDocs).toBeVisible({ timeout: 15000 });
    await expect(modalDocs.getByText(/Cargando/i)).toBeHidden({ timeout: 20000 });

    const botonesVerArchivo = modalDocs.getByRole("button", { name: /^Ver$/i });
    await expect(botonesVerArchivo.first()).toBeVisible({ timeout: 10000 });

    const totalArchivos = await botonesVerArchivo.count();
    expect(totalArchivos).toBeGreaterThan(0);

    registrarLog(
      CREDENCIALES.organizacion.email,
      "MODULO-DOCUMENTOS",
      "Operativa (Organización): Revisión de expediente y documentos adjuntos",
      Date.now() - inicio,
      "PASS",
      `ArchivosCargados=${totalArchivos}`
    );
  });

  test("7. [Organización] Log out: Cierre de sesión limpio", async ({ page }) => {
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.organizacion);

    await page.getByText(/cerrar sesión/i).first().click();
    await expect(page).toHaveURL(/login|inicio/, { timeout: 15000 });

    registrarLog(
      CREDENCIALES.organizacion.email,
      "MODULO-AUTH",
      "Log out (Rol Organización)",
      Date.now() - inicio,
      "PASS"
    );
  });

  // =========================================================================
  // BLOQUE 2: ROL ADMINISTRADOR (ACCESO, SUPERVISIÓN Y LOG OUT)
  // =========================================================================

  test("8. [Admin] Log in: Autenticación con credenciales de Administrador", async ({ page }) => {
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.admin);

    await expect(page.locator("nav, main").first()).toBeVisible({ timeout: 15000 });

    registrarLog(
      CREDENCIALES.admin.email,
      "MODULO-AUTH",
      "Log in (Rol Administrador)",
      Date.now() - inicio,
      "PASS"
    );
  });

  test("9. [Admin] Operativa: Supervisión de organizaciones, usuarios y reportes", async ({ page }) => {
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.admin);

    const navPrincipal = page.getByRole("navigation", { name: /Navegación principal/i });
    await expect(navPrincipal).toBeVisible({ timeout: 15000 });

    const enlacesAdmin = navPrincipal.getByRole("link");
    await expect(enlacesAdmin.first()).toBeVisible({ timeout: 15000 });

    const totalEnlaces = await enlacesAdmin.count();
    const modulosVisitados = [];

    for (let i = 0; i < totalEnlaces; i++) {
      const enlace = enlacesAdmin.nth(i);
      const texto = (await enlace.innerText()).trim();
      if (texto && !/inicio/i.test(texto)) {
        await enlace.click();
        await expect(page.locator("main")).toBeVisible({ timeout: 15000 });
        modulosVisitados.push(texto);
      }
    }

    expect(modulosVisitados.length).toBeGreaterThan(0);

    registrarLog(
      CREDENCIALES.admin.email,
      "MODULO-ADMIN",
      `Operativa (Admin): Supervisión de módulos (${modulosVisitados.join(", ")})`,
      Date.now() - inicio,
      "PASS",
      `ModulosVerificados=${modulosVisitados.length}`
    );
  });

  test("10. [Admin] Log out: Cierre de sesión de Administrador", async ({ page }) => {
    const inicio = Date.now();
    await iniciarSesionComo(page, CREDENCIALES.admin);

    await page.getByText(/cerrar sesión/i).first().click();
    await expect(page).toHaveURL(/login|inicio/, { timeout: 15000 });

    registrarLog(
      CREDENCIALES.admin.email,
      "MODULO-AUTH",
      "Log out (Rol Administrador)",
      Date.now() - inicio,
      "PASS"
    );
  });

  // =========================================================================
  // BLOQUE 3: SONDA SINTÉTICA DE DISPONIBILIDAD SLA
  // =========================================================================

  test("11. [Sonda SLA] Verificación directa de disponibilidad API REST + MySQL", async ({ request }) => {
    const inicio = Date.now();

    const respuesta = await request.post(`${API_URL}/api/auth/login`, {
      data: {
        email: CREDENCIALES.organizacion.email,
        password: CREDENCIALES.organizacion.password,
      },
    });
    const duracion = Date.now() - inicio;

    expect(respuesta.status()).toBe(200);

    const cumpleSlt = duracion <= 2000;
    registrarLog(
      "Sonda-Playwright",
      "SONDA-GLOBAL",
      "Verificación directa de disponibilidad API REST + MySQL",
      duracion,
      "PASS",
      `HTTP=${respuesta.status()} | CumpleSLT_2000ms=${cumpleSlt}`
    );
  });
});