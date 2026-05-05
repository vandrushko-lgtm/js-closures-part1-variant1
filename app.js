const output = document.getElementById('output');
const print = (text, type = '') => {
  const spanClass = type === 'hist' ? 'log-hist' : type === 'err' ? 'log-err' : '';
  output.innerHTML += `\n<span class="${spanClass}">> ${text}</span>`;
  output.scrollTop = output.scrollHeight;
};
document.getElementById('btnClear').addEventListener('click', () => { output.innerHTML = "Готово до роботи."; });

// ==========================================
// ФАБРИКИ ЛІЧИЛЬНИКІВ (Module Pattern / Closures)
// ==========================================

// 1. Базовий лічильник
const createCounter = (initial = 0) => {
  let count = initial; // Приватна змінна
  return {
    increment: () => ++count,
    decrement: () => --count,
    get: () => count
  };
};

// 2. Лімітований лічильник (з валідацією меж)
const createLimitedCounter = (min, max) => {
  let count = min;
  return {
    increment: () => {
      if (count < max) count++;
      else print(`[Обмеження] Досягнуто максимум (${max})!`, 'err');
      return count;
    },
    decrement: () => {
      if (count > min) count--;
      else print(`[Обмеження] Досягнуто мінімум (${min})!`, 'err');
      return count;
    },
    get: () => count
  };
};

// 3. Кроковий лічильник (зі змінним кроком)
const createStepCounter = (initialStep = 1) => {
  let count = 0;
  let step = initialStep;
  return {
    increment: () => { count += step; return count; },
    decrement: () => { count -= step; return count; },
    setStep: (newStep) => { step = newStep; },
    get: () => count
  };
};

// 4. Іменний лічильник з трекінгом історії змін
const createNamedCounter = (name) => {
  let count = 0;
  const history = []; // Приватний масив для збереження логів

  const logAction = (action, prev, current) => {
    history.push({
      time: new Date().toLocaleTimeString(),
      action: action,
      from: prev,
      to: current
    });
  };

  return {
    getName: () => name,
    increment: () => {
      let prev = count;
      count++;
      logAction('Increment', prev, count);
      return count;
    },
    decrement: () => {
      let prev = count;
      count--;
      logAction('Decrement', prev, count);
      return count;
    },
    get: () => count,
    getHistory: () => [...history] // Повертаємо копію, щоб не можна було змінити оригінал ззовні
  };
};

// ==========================================
// ІНІЦІАЛІЗАЦІЯ ЕКЗЕМПЛЯРІВ ТА UI
// ==========================================

const basic = createCounter(0);
const limited = createLimitedCounter(0, 5);
const stepCounter = createStepCounter(10);
const named = createNamedCounter('SuperUser_1');

// 1. Базовий
document.getElementById('btnBasicInc').addEventListener('click', () => print(`[Basic] Value: ${basic.increment()}`));
document.getElementById('btnBasicDec').addEventListener('click', () => print(`[Basic] Value: ${basic.decrement()}`));

// 2. Лімітований
document.getElementById('btnLimInc').addEventListener('click', () => print(`[Limited] Value: ${limited.increment()}`));
document.getElementById('btnLimDec').addEventListener('click', () => print(`[Limited] Value: ${limited.decrement()}`));

// 3. Кроковий
document.getElementById('btnStepInc').addEventListener('click', () => print(`[Step Counter] Value: ${stepCounter.increment()}`));
document.getElementById('btnStepDec').addEventListener('click', () => print(`[Step Counter] Value: ${stepCounter.decrement()}`));

// 4. Іменний з історією
document.getElementById('btnNamedInc').addEventListener('click', () => print(`[${named.getName()}] Value: ${named.increment()}`));
document.getElementById('btnNamedDec').addEventListener('click', () => print(`[${named.getName()}] Value: ${named.decrement()}`));
document.getElementById('btnNamedHist').addEventListener('click', () => {
  const h = named.getHistory();
  print(`\n--- Історія змін для ${named.getName()} ---`, 'hist');
  if (h.length === 0) return print(`Історія порожня.`, 'hist');
  
  h.forEach((record, index) => {
    print(`${index + 1}. [${record.time}] ${record.action} | ${record.from} ➔ ${record.to}`, 'hist');
  });
});