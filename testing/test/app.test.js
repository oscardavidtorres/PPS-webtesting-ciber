// javascript
const { expect } = require('chai');

describe('Password Analyzer - unit tests', function () {
  this.timeout(5000);

  let analyzePassword, convertSeconds, sha1, checkHIBP, analyzeAndDisplay;

  before(() => {
    // Crear elementos simulados con addEventListener y trigger
    global._elements = {
      passwordInput: { value: '', type: 'password', innerHTML: '', _handlers: {}, addEventListener(event, fn) { this._handlers[event] = fn; } , trigger(event, ev){ if(this._handlers[event]) this._handlers[event](ev); } },
      checkBtn: { innerHTML: '', _handlers: {}, addEventListener(event, fn) { this._handlers[event] = fn; }, trigger(event, ev){ if(this._handlers[event]) this._handlers[event](ev); } },
      toggleVisibility: { innerHTML: '', _handlers: {}, addEventListener(event, fn) { this._handlers[event] = fn; }, trigger(event, ev){ if(this._handlers[event]) this._handlers[event](ev); } },
      result: { innerHTML: '' },
      suggestions: { innerHTML: '' },
      hibpResult: { innerHTML: '' }
    };

    // document.getElementById -> devuelve el elemento simulado
    global.document = {
      getElementById: (id) => global._elements[id]
    };

    // TextEncoder polyfill si falta
    if (typeof TextEncoder === 'undefined') {
      global.TextEncoder = require('util').TextEncoder;
    }

    // crypto.subtle.digest polyfill usando Node crypto si hace falta
    if (!global.crypto || !global.crypto.subtle) {
      const nodeCrypto = require('crypto');
      global.crypto = {
        subtle: {
          digest: async (alg, data) => {
            const buf = Buffer.from(data);
            const hash = nodeCrypto.createHash('sha1').update(buf).digest();
            // Convert Buffer to ArrayBuffer
            const ab = hash.buffer.slice(hash.byteOffset, hash.byteOffset + hash.byteLength);
            return ab;
          }
        }
      };
    }

    // Default fetch stub (vacío) — será sobrescrito en tests específicos
    global.fetch = async () => ({ text: async () => '' });

    // Cargar el módulo app.js y obtener las funciones exportadas
    const appFunctions = require('../../app_broken.js');
    analyzePassword = appFunctions.analyzePassword;
    convertSeconds = appFunctions.convertSeconds;
    sha1 = appFunctions.sha1;
    checkHIBP = appFunctions.checkHIBP;
    analyzeAndDisplay = appFunctions.analyzeAndDisplay;
  });

  afterEach(() => {
    // Reset fetch a stub neutro
    global.fetch = async () => ({ text: async () => '' });
  });

  it('analyzePassword: strong password should yield score 90 and Fuerte', () => {
    const res = analyzePassword('Abc123!@');
    expect(res).to.be.an('object');
    expect(res.score).to.equal(90); // 25 length +10 extra if >=12 (not here) => 25, upper 15, lower 10, number 15, symbol 25 = 90
    expect(res.level).to.equal('Fuerte');
    expect(res.suggestions).to.be.an('array').that.is.empty;
    expect(res.time).to.be.a('string');
  });

  it('analyzePassword: short password yields Débil and contains suggestions', () => {
    const res = analyzePassword('abc');
    expect(res.level).to.equal('Débil');
    expect(res.suggestions).to.include('Usa al menos 8 caracteres.');
    expect(res.suggestions).to.include('Incluye mayúsculas.');
    expect(res.suggestions).to.include('Añade números.');
    expect(res.suggestions).to.include('Usa símbolos especiales.');
  });

  it('convertSeconds formats ranges correctly', () => {
    expect(convertSeconds(0.5)).to.equal('menos de 1 segundo');
    expect(convertSeconds(30)).to.equal('30.00 segundos');
    expect(convertSeconds(7200)).to.equal('2.00 horas');
  });

  it('sha1 produces known SHA-1 for "password"', async () => {
    const h = await sha1('password');
    expect(h).to.equal('5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8');
  });

  it('checkHIBP returns pwned when suffix present (stubbed fetch)', async () => {
    const testPwd = 'password';
    const hash = await sha1(testPwd);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    // Stub fetch to return suffix with count 42
    global.fetch = async (url) => {
      expect(url).to.include(prefix);
      return { text: async () => `${suffix}:42\nOTHER:1` };
    };

    const res = await checkHIBP(testPwd);
    expect(res.pwned).to.be.true;
    expect(res.count).to.equal(42);
  });

  it('checkHIBP returns not pwned when suffix absent (stubbed fetch)', async () => {
    const testPwd = 'unique_password_12345';
    // Stub fetch to return unrelated lines
    global.fetch = async () => ({ text: async () => 'AAAAAAAAAAAAAAAAAAAAAAAA:1\nBBBBBBBBBBBBBBBBBBBBBBBB:2' });

    const res = await checkHIBP(testPwd);
    expect(res.pwned).to.be.false;
  });

  it('analyzeAndDisplay updates DOM and shows safe hibp message when checkHIBP stubbed', async () => {
    // Preparar input y stub de checkHIBP
    global._elements.passwordInput.value = 'Abc123!@';
    // Sustituir checkHIBP para evitar red
    global.checkHIBP = async () => ({ pwned: false });

    await analyzeAndDisplay();

    expect(global._elements.result.innerHTML).to.be.a('string').and.to.include('Nivel');
    expect(global._elements.hibpResult.innerHTML).to.include('No se ha encontrado');
  });

  it('toggleVisibility click toggles input.type and button innerHTML', () => {
    const input = global._elements.passwordInput;
    const btn = global._elements.toggleVisibility;

    // Inicial: password
    input.type = 'password';
    btn.innerHTML = '<i class="fa-solid fa-eye"></i>';

    // Simular click: el handler fue registrado al cargar app.js
    btn.trigger('click');

    expect(input.type).to.equal('text');
    expect(btn.innerHTML).to.include('fa-eye-slash');

    // Otro click vuelve a ocultar
    btn.trigger('click');
    expect(input.type).to.equal('password');
    expect(btn.innerHTML).to.include('fa-eye');
  });
});
