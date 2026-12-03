const INITIAL_RESERVE = 100000;

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export class SimStateStore {
  constructor(onChange = null) {
    this.onChange = onChange;
    this._initial = {
      qbcReserve: INITIAL_RESERVE,
      qbcIssued: 0,
      cardStatus: 'ACTIVE',
      ledger: [{ id: 'SIM-TX-001', note: 'Initial simulated reserve', amountQBC: INITIAL_RESERVE }],
      sectors: {}
    };
    this.state = clone(this._initial);
    this._emit();
  }

  getSnapshot() {
    return clone(this.state);
  }

  simulateIssueQbc(rawAmount, rawNote) {
    const amount = Math.round(Number(rawAmount) * 100) / 100;
    const note = String(rawNote || '').trim();
    if (!Number.isFinite(amount) || amount <= 0 || !note) return false;
    if (amount > this.state.qbcReserve) return false;

    this.state.qbcReserve = Math.round((this.state.qbcReserve - amount) * 100) / 100;
    this.state.qbcIssued = Math.round((this.state.qbcIssued + amount) * 100) / 100;
    this.state.ledger.unshift({
      id: `SIM-TX-${String(this.state.ledger.length + 1).padStart(3, '0')}`,
      note: `[SIMULATED] ${note}`,
      amountQBC: amount
    });
    this._emit();
    return true;
  }

  setCardStatus(status) {
    const allowed = ['ACTIVE', 'SUSPENDED', 'BLOCKED'];
    if (!allowed.includes(status)) return false;
    this.state.cardStatus = status;
    this._emit();
    return true;
  }

  cycleSectorStatus(sectorId) {
    const current = this.state.sectors[sectorId] || {
      machineryStatus: 'Ready (Sim)',
      testingStatus: 'Pending (Sim)',
      dispatchStatus: 'Standby (Sim)'
    };
    const states = ['Standby (Sim)', 'In Progress (Sim)', 'Complete (Sim)'];
    const next = (value) => states[(states.indexOf(value) + 1 + states.length) % states.length];
    this.state.sectors[sectorId] = {
      machineryStatus: next(current.machineryStatus),
      testingStatus: next(current.testingStatus),
      dispatchStatus: next(current.dispatchStatus)
    };
    this._emit();
  }

  resetSimulation() {
    this.state = clone(this._initial);
    this._emit();
  }

  _emit() {
    if (typeof this.onChange === 'function') this.onChange(this.getSnapshot());
  }
}
