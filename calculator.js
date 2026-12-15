/* All concentrations are expressed as percentages, all volumes in litres. */
(function (root) {
  'use strict';
  function calculate(capacity, current, volume, added) {
    if (![capacity, current, volume, added].every(Number.isFinite)) throw new RangeError('Enter valid numbers in all fields.');
    if (capacity <= 0) throw new RangeError('Tank capacity must be greater than zero.');
    if (current < 0 || current > 100 || added < 0 || added > 100) throw new RangeError('Concentrations must be between 0 and 100%.');
    if (volume < 0 || volume >= capacity) throw new RangeError('Added volume must be non-negative and less than tank capacity.');
    const fraction = volume / capacity;
    const minimum = (1 - fraction) * current;
    const maximum = minimum + fraction * 100;
    const final = Math.max(0, Math.min(100, minimum + fraction * added));
    return { final, minimum, maximum: Math.min(100, maximum), fraction, existing: capacity - volume, change: final - current };
  }
  if (typeof module === 'object' && module.exports) module.exports = { calculate };
  else root.Concentration = { calculate };
})(typeof globalThis !== 'undefined' ? globalThis : this);
