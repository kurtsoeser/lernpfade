(function () {
  function parse(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
    var normalized = String(value == null ? '' : value)
      .trim()
      .replace(/\s/g, '')
      .replace(/\u2212/g, '-')
      .replace(/'/g, '')
      .replace(/\u00b7/g, '*')
      .replace(/\u00d7/g, '*')
      .replace(/\u22c5/g, '*');
    var isPercent = normalized.charAt(normalized.length - 1) === '%';
    if (isPercent) normalized = normalized.slice(0, -1);
    if (!normalized) return NaN;

    var match = normalized.match(
      /^([+-]?\d+(?:[.,]\d+)?)(?:\*?10\^\(?|\*10\^\(?|e)([+-]?\d+)\)?$/i
    );
    var result;
    if (match) {
      result = parse(match[1]) * Math.pow(10, Number(match[2]));
    } else {
      match = normalized.match(/^10\^\(?([+-]?\d+)\)?$/i);
      if (match) {
        result = Math.pow(10, Number(match[1]));
      } else if (normalized.indexOf('/') !== -1) {
        var parts = normalized.split('/');
        if (parts.length !== 2) return NaN;
        var numerator = parse(parts[0]);
        var denominator = parse(parts[1]);
        result =
          Number.isFinite(numerator) &&
          Number.isFinite(denominator) &&
          denominator !== 0
            ? numerator / denominator
            : NaN;
      } else {
        if (normalized.indexOf(',') !== -1) {
          normalized = normalized.replace(/\./g, '').replace(',', '.');
        }
        result = Number(normalized);
      }
    }
    return isPercent ? result / 100 : result;
  }

  function nearlyEqual(actual, expected, tolerance) {
    return (
      Number.isFinite(actual) &&
      Number.isFinite(expected) &&
      Math.abs(actual - expected) <= (tolerance == null ? 0.01 : tolerance)
    );
  }

  window.LernpfadeNumberParser = {
    parse: parse,
    nearlyEqual: nearlyEqual
  };
  window.parseLernpfadNumber = parse;
  window.parseNum = parse;
  window.parseAnswerNumber = parse;
  window.approxEq = nearlyEqual;
})();
