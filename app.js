// --- Función principal sin regex ---
function analyzePassword(password) {
  let score = 0;
  const suggestions = [];

  if (password.length >= 8) score += 25;
  else suggestions.push("Usa al menos 8 caracteres.");
  if (password.length >= 12) score += 10;

  let hasUpper = false, hasLower = false, hasNumber = false, hasSymbol = false;

  for (let char of password) {
    if (char >= "A" && char <= "Z") hasUpper = true;
    else if (char >= "a" && char <= "z") hasLower = true;
    else if (char >= "0" && char <= "9") hasNumber = true;
    else hasSymbol = true;
  }

  if (hasUpper) score += 15;
  else suggestions.push("Incluye mayúsculas.");
  if (hasLower) score += 10;
  else suggestions.push("Incluye minúsculas.");
  if (hasNumber) score += 15;
  else suggestions.push("Añade números.");
  if (hasSymbol) score += 25;
  else suggestions.push("Usa símbolos especiales.");

  const comunes = ["password", "1234", "admin", "qwerty"];
  if (comunes.some(w => password.toLowerCase().includes(w))) {
    score -= 30;
    suggestions.push("Evita palabras comunes o secuencias numéricas.");
  }

  let level;
  if (score < 40) level = "Débil";
  else if (score < 70) level = "Media";
  else level = "Fuerte";

  const chars = 26 + 26 + 10 + 32;
  const combinations = Math.pow(chars, password.length);
  const attemptsPerSecond = 1e9;
  const seconds = combinations / attemptsPerSecond;

  return { score, level, time: convertSeconds(seconds), suggestions };
}

function convertSeconds(sec) {
  if (sec < 1) return "menos de 1 segundo";
  if (sec < 60) return `${sec.toFixed(2)} segundos`;
  if (sec < 3600) return `${(sec / 60).toFixed(2)} minutos`;
  if (sec < 86400) return `${(sec / 3600).toFixed(2)} horas`;
  if (sec < 31536000) return `${(sec / 86400).toFixed(2)} días`;
  if (sec < 31536000 * 10) return `${(sec / 31536000).toFixed(2)} años`;
  if (sec < 31536000 * 1000) return "varios siglos";
  if (sec < 31536000 * 1e6) return "miles de años";
  if (sec < 31536000 * 1e9) return "millones de años";
  return "millones de millones de años";
}

async function sha1(str) {
  const buffer = new TextEncoder().encode(str);
  const hashBuffer = await crypto.subtle.digest("SHA-1", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

async function checkHIBP(password) {
  const hash = await sha1(password);
  const prefix = hash.slice(0, 5);
  const suffix = hash.slice(5);

  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
  const text = await response.text();

  const found = text.split("\n").find(line => line.startsWith(suffix));
  if (found) {
    const count = parseInt(found.split(":")[1]);
    return { pwned: true, count };
  } else {
    return { pwned: false };
  }
}

// --- Función principal ---
async function analyzeAndDisplay() {
  const password = document.getElementById("passwordInput").value.trim();
  const resultDiv = document.getElementById("result");
  const suggestionsDiv = document.getElementById("suggestions");
  const hibpDiv = document.getElementById("hibpResult");

  if (!password) {
    resultDiv.innerHTML = `<p class="weak">Introduce una contraseña</p>`;
    suggestionsDiv.innerHTML = "";
    hibpDiv.innerHTML = "";
    return;
  }

  const { score, level, time, suggestions } = analyzePassword(password);
  resultDiv.innerHTML = `
    <p class="${level.toLowerCase()}">
      Nivel: <strong>${level}</strong> (${score}/100)
    </p>
    <p>Estimado: <strong>${time}</strong></p>
  `;

  suggestionsDiv.innerHTML = suggestions.length
    ? `<ul>${suggestions.map(s => `<li>${s}</li>`).join("")}</ul>`
    : `<p class="strong">Tu contraseña cumple todos los criterios.</p>`;

  hibpDiv.innerHTML = `<p>Consultando base de datos...</p>`;
  const hibpResult = await checkHIBP(password);

  if (hibpResult.pwned) {
    hibpDiv.innerHTML = `
      <p class="pwned">Esta contraseña ha aparecido en <strong>${hibpResult.count.toLocaleString()}</strong> filtraciones conocidas.</p>
    `;
  } else {
    hibpDiv.innerHTML = `
      <p class="safe">No se ha encontrado esta contraseña en bases de datos públicas.</p>
    `;
  }
}

// --- Eventos ---
document.getElementById("checkBtn").addEventListener("click", analyzeAndDisplay);

//Permitir usar ENTER
document.getElementById("passwordInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    analyzeAndDisplay();
  }
});

//Mostrar / ocultar contraseña
document.getElementById("toggleVisibility").addEventListener("click", () => {
  const input = document.getElementById("passwordInput");
  const btn = document.getElementById("toggleVisibility");

  if (input.type === "password") {
    input.type = "text";
    btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>'; // 👁️‍🗨️ Mostrar icono de ojo tachado
  } else {
    input.type = "password";
    btn.innerHTML = '<i class="fa-solid fa-eye"></i>'; // 👁️ Mostrar icono de ojo
  }
});
