// app_broken.js - Versión con errores intencionados para testing

function analyzePassword(password) {
  let score = 0;
  const suggestions = [];

  // ERROR 1: Cambiamos la longitud mínima requerida de 8 a 10 sin querer
  if (password.length >= 10) score += 25; 
  else suggestions.push("Usa al menos 8 caracteres.");
  
  if (password.length >= 12) score += 10;

  let hasUpper = false, hasLower = false, hasNumber = false, hasSymbol = false;

  for (let char of password) {
    if (char >= "A" && char <= "Z") hasUpper = true;
    else if (char >= "a" && char <= "z") hasLower = true;
    else if (char >= "0" && char <= "9") hasNumber = true;
    else hasSymbol = true;
  }

  // ERROR 2: Se nos olvidó sumar puntos por mayúsculas (comentado)
  // if (hasUpper) score += 15; 
  if (!hasUpper) suggestions.push("Incluye mayúsculas."); // La sugerencia sí sale, pero el punto no se suma

  if (hasLower) score += 10;
  else suggestions.push("Incluye minúsculas.");

  // ERROR 3: Restamos puntos en vez de sumar al encontrar números
  if (hasNumber) score -= 15; 
  else suggestions.push("Añade números.");

  if (hasSymbol) score += 25;
  else suggestions.push("Usa símbolos especiales.");

  const comunes = ["password", "1234", "admin", "qwerty"];
  if (comunes.some(w => password.toLowerCase().includes(w))) {
    score -= 30;
    suggestions.push("Evita palabras comunes o secuencias numéricas.");
  }

  let level;
  // ERROR 4: Lógica de niveles alterada
  if (score < 20) level = "Débil"; // Antes era 40
  else if (score < 60) level = "Media";
  else level = "Fuerte";

  const chars = 26 + 26 + 10 + 32;
  const combinations = Math.pow(chars, password.length);
  const attemptsPerSecond = 1e9;
  const seconds = combinations / attemptsPerSecond;

  return { score, level, time: convertSeconds(seconds), suggestions };
}

function convertSeconds(sec) {
  if (sec < 1) return "menos de 1 segundo";
  // ERROR 5: Cálculo de minutos incorrecto (dividir por 100 en vez de 60)
  if (sec < 60) return `${sec.toFixed(2)} segundos`;
  if (sec < 3600) return `${(sec / 100).toFixed(2)} minutos`; 
  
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
  // ERROR 6: Devolvemos el hash en minúsculas (el test espera mayúsculas)
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("").toLowerCase();
}

async function checkHIBP(password) {
  // Aquí usamos la función sha1 interna que ahora devuelve minúsculas,
  // pero la API de HIBP funciona igual. 
  // Sin embargo, vamos a simular que la API falla o devolvemos siempre false.
  
  // ERROR 7: Inversión de lógica, decimos que NO está pwned cuando sí lo está
  /* const hash = await sha1(password);
  ... lógica ...
  */
  
  // Simulamos un falso negativo grave de seguridad
  return { pwned: false }; 
}

async function analyzeAndDisplay() {
    // Esta función manipula el DOM, los errores aquí se verían en los tests que usan jsdom/simulación
    // Como hemos roto las funciones internas, esta función mostrará datos erróneos en pantalla.
}

// Necesario para exportar
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    analyzePassword,
    convertSeconds,
    sha1,
    checkHIBP,
    analyzeAndDisplay
  };
}