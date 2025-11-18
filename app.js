// Función que analiza la contraseña
function analyzePassword(password) {
  let score = 0;                     // Puntuación de la contraseña
  const suggestions = [];            // Lista de sugerencias para mejorarla

  // Longitud de la contraseña
  if (password.length >= 8) score += 25;           // +25 puntos si tiene 8 o más caracteres
  else suggestions.push("Usa al menos 8 caracteres.");
  if (password.length >= 12) score += 10;          // +10 extra si tiene 12 o más (más seguridad)

  // Variables para saber qué tipos de caracteres contiene
  let hasUpper = false, hasLower = false, hasNumber = false, hasSymbol = false;

  // Recorremos la contraseña carácter a carácter
  for (let char of password) {
    if (char >= "A" && char <= "Z") hasUpper = true;       // Detecta mayúsculas
    else if (char >= "a" && char <= "z") hasLower = true;  // Detecta minúsculas
    else if (char >= "0" && char <= "9") hasNumber = true; // Detecta números
    else hasSymbol = true;                                 // Detecta símbolos
  }

  // Asigna puntos según lo que tenga
  if (hasUpper) score += 15;
  else suggestions.push("Incluye mayúsculas.");
  if (hasLower) score += 10;
  else suggestions.push("Incluye minúsculas.");
  if (hasNumber) score += 15;
  else suggestions.push("Añade números.");
  if (hasSymbol) score += 25;
  else suggestions.push("Usa símbolos especiales.");

  // Penaliza contraseñas comunes
  const comunes = ["password", "1234", "admin", "qwerty"];
  if (comunes.some(w => password.toLowerCase().includes(w))) {
    score -= 30; // Resta puntos
    suggestions.push("Evita palabras comunes o secuencias numéricas.");
  }

  // Define el nivel final según la puntuación
  let level;
  if (score < 40) level = "Débil";
  else if (score < 70) level = "Media";
  else level = "Fuerte";

  // Cálculo aproximado del tiempo de crackeo
  const chars = 26 + 26 + 10 + 32; // letras mayus + minus + números + símbolos
  const combinations = Math.pow(chars, password.length);
  const attemptsPerSecond = 1e9; // 1.000 millones de intentos por segundo
  const seconds = combinations / attemptsPerSecond;

  // Devuelve los resultados
  return { score, level, time: convertSeconds(seconds), suggestions };
}

// Convierte segundos en un formato legible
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

// Calcula el hash SHA-1 de la contraseña
async function sha1(str) {
  const buffer = new TextEncoder().encode(str); // Convierte texto en bytes
  const hashBuffer = await crypto.subtle.digest("SHA-1", buffer); // Calcula SHA-1
  const hashArray = Array.from(new Uint8Array(hashBuffer));        // Array de bytes
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

// Comprueba si la contraseña aparece en filtraciones (HIBP)
async function checkHIBP(password) {
  const hash = await sha1(password);          // Genera el hash
  const prefix = hash.slice(0, 5);            // 5 primeros caracteres
  const suffix = hash.slice(5);               // El resto

  // Consulta la API de HaveIBeenPwned con el prefijo
  const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`);
  const text = await response.text();

  // Busca si el sufijo aparece en los resultados
  const found = text.split("\n").find(line => line.startsWith(suffix));
  if (found) {
    const count = parseInt(found.split(":")[1]);
    return { pwned: true, count }; // Está filtrada
  } else {
    return { pwned: false };       // No aparece
  }
}

// Función que analiza la contraseña y muestra resultados
async function analyzeAndDisplay() {
  //Coger los valores del input y divs de resultado
  const password = document.getElementById("passwordInput").value.trim();
  const resultDiv = document.getElementById("result");
  const suggestionsDiv = document.getElementById("suggestions");
  const hibpDiv = document.getElementById("hibpResult");

  // Si no hay nada escrito
  if (!password) {
    resultDiv.innerHTML = `<p class="weak">Introduce una contraseña</p>`;
    suggestionsDiv.innerHTML = "";
    hibpDiv.innerHTML = "";
    return;
  }

  // Analiza la contraseña
  const { score, level, time, suggestions } = analyzePassword(password);

  // Muestra resultados de nivel y tiempo estimado
  resultDiv.innerHTML = `
    <p class="${level.toLowerCase()}">
      Nivel: <strong>${level}</strong> (${score}/100)
    </p>
    <p>Estimado: <strong>${time}</strong></p>
  `;

  // Muestra sugerencias de mejora
  suggestionsDiv.innerHTML = suggestions.length
    ? `<ul>${suggestions.map(s => `<li>${s}</li>`).join("")}</ul>`
    : `<p class="strong">Tu contraseña cumple todos los criterios.</p>`;

  // Comprobación en Have I Been Pwned
  hibpDiv.innerHTML = `<p>Consultando base de datos...</p>`;
  const hibpResult = await checkHIBP(password);
  //comprobacion y mensaje en funcion del resultado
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

// Eventos (acciones del usuario)
document.getElementById("checkBtn").addEventListener("click", analyzeAndDisplay);

// Permitir pulsar ENTER en lugar de hacer clic
document.getElementById("passwordInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    analyzeAndDisplay();
  }
});

// Mostrar / ocultar contraseña con iconos
document.getElementById("toggleVisibility").addEventListener("click", () => {
  const input = document.getElementById("passwordInput");
  const btn = document.getElementById("toggleVisibility");

  if (input.type === "password") {
    input.type = "text"; // Muestra la contraseña
    btn.innerHTML = '<i class="fa-solid fa-eye-slash"></i>'; // Cambia icono a ojo tachado
  } else {
    input.type = "password"; // Oculta la contraseña
    btn.innerHTML = '<i class="fa-solid fa-eye"></i>';       // Cambia icono a ojo normal
  }
});

// Exponer funciones para que puedan ser probadas por Node.js
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    analyzePassword,
    convertSeconds,
    sha1,
    checkHIBP,
    analyzeAndDisplay
  };
}