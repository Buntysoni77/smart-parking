let MAX_SLOTS = parseInt(document.getElementById('maxSlots').value, 10) || 5;
const parkingStack = [];
const waitingQueue = [];
const carMap = new Map();

const slotStackEl = document.getElementById('slotStack');
const queueListEl = document.getElementById('queueList');
const logEl = document.getElementById('log');

const parkedCountEl = document.getElementById('parkedCount');
const queueCountEl = document.getElementById('queueCount');
const mapCountEl = document.getElementById('mapCount');
const slotsBadge = document.getElementById('slotsBadge');

const carInput = document.getElementById('carInput');
const parkBtn = document.getElementById('parkBtn');
const removeBtn = document.getElementById('removeBtn');
const findBtn = document.getElementById('findBtn');
const clearBtn = document.getElementById('clearBtn');
const maxSlotsInput = document.getElementById('maxSlots');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');

function log(msg, level='info') {
  const el = document.createElement('div');
  el.style.marginBottom='6px';
  el.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  if (level === 'error') el.style.color = 'var(--danger)';
  if (level === 'success') el.style.color = 'var(--success)';
  logEl.appendChild(el);
  logEl.scrollTop = logEl.scrollHeight;
}

function refreshUI() {
  slotStackEl.innerHTML = '<div style="font-weight:700; margin-bottom:8px">Slots (1..' + MAX_SLOTS + ')</div>';
  const slotMap = new Map();
  for (const item of parkingStack) slotMap.set(item.slotNumber, item.carNumber);

  for (let s = MAX_SLOTS; s >= 1; s--) {
    const div = document.createElement('div');
    const car = slotMap.get(s);
    if (car) {
      div.className='slot';
      div.innerHTML = `<div>Slot ${s}</div><div style="opacity:0.95">${car}</div>`;
    } else {
      div.className='slot empty';
      div.textContent = `Slot ${s} → empty`;
    }
    slotStackEl.appendChild(div);
  }

  queueListEl.querySelectorAll('.queue-item').forEach(n=>n.remove());
  if (waitingQueue.length === 0) {
    const p = document.createElement('div');
    p.style.color='var(--muted)';
    p.style.marginTop='8px';
    p.textContent = 'No cars waiting.';
    queueListEl.appendChild(p);
  } else {
    for (let i = 0; i < waitingQueue.length; i++) {
      const q = document.createElement('div');
      q.className='queue-item';
      q.innerHTML = `<div>#${i+1} ${waitingQueue[i]}</div><div style="opacity:0.9">waiting</div>`;
      queueListEl.appendChild(q);
    }
  }

  parkedCountEl.textContent = parkingStack.length;
  queueCountEl.textContent = waitingQueue.length;
  mapCountEl.textContent = carMap.size;
  slotsBadge.textContent = 'Slots: ' + MAX_SLOTS;
}

function normalizePlate(s) {
  return s.trim().toUpperCase();
}

function parkCar(plate) {
  plate = normalizePlate(plate);
  if (!plate) return log('Enter a car plate first', 'error');
  if (carMap.has(plate)) return log(`Car ${plate} is already parked!`, 'error');

  if (parkingStack.length < MAX_SLOTS) {
    const slotNum = parkingStack.length + 1;
    parkingStack.push({slotNumber: slotNum, carNumber: plate});
    carMap.set(plate, slotNum);
    log(`Car ${plate} parked at slot ${slotNum}`, 'success');
  } else {
    waitingQueue.push(plate);
    log(`Parking full — ${plate} added to waiting queue`);
  }
  refreshUI();
}

function removeCar(plate) {
  plate = normalizePlate(plate);
  if (!plate) return log('Enter a car plate to remove', 'error');
  if (!carMap.has(plate)) return log(`Car ${plate} not found.`, 'error');

  const temp = [];
  let found = false;
  while (parkingStack.length > 0) {
    const top = parkingStack.pop();
    if (top.carNumber === plate) {
      log(`Car ${plate} removed from slot ${top.slotNumber}`, 'success');
      carMap.delete(plate);
      found = true;
      break;
    } else temp.push(top);
  }
  while (temp.length > 0) parkingStack.push(temp.pop());
  if (found && waitingQueue.length > 0) {
    const nextCar = waitingQueue.shift();
    parkCar(nextCar);
    log(`Car ${nextCar} moved from queue to parking.`);
  }
  refreshUI();
}

function findCar(plate) {
  plate = normalizePlate(plate);
  if (!plate) return log('Enter a car plate to find', 'error');
  if (carMap.has(plate)) log(`Car ${plate} is parked at slot ${carMap.get(plate)}`, 'success');
  else if (waitingQueue.includes(plate))
    log(`Car ${plate} is in waiting queue (position ${waitingQueue.indexOf(plate)+1}).`);
  else log(`Car ${plate} not found.`, 'error');
}

function clearAll() {
  parkingStack.length = 0;
  waitingQueue.length = 0;
  carMap.clear();
  log('Cleared all parking data');
  refreshUI();
}

// Event bindings
parkBtn.onclick = () => { parkCar(carInput.value); carInput.value=''; };
removeBtn.onclick = () => { removeCar(carInput.value); carInput.value=''; };
findBtn.onclick = () => { findCar(carInput.value); carInput.value=''; };
clearBtn.onclick = () => { if (confirm('Clear all?')) clearAll(); };
searchBtn.onclick = () => { findCar(searchInput.value); searchInput.value=''; };
maxSlotsInput.onchange = () => {
  MAX_SLOTS = Math.min(Math.max(1, parseInt(maxSlotsInput.value, 10)), 20);
  log(`Max slots set to ${MAX_SLOTS}`);
  refreshUI();
};

// demo data
(function seed(){
  const samples = ['KA01','MH11','DL10','TN22','GJ05','UP32'];
  for (let i=0;i<samples.length;i++) parkCar(samples[i]);
})();
