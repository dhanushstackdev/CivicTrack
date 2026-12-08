import { useEffect, useState } from 'react';
import { locationService } from '../../services/locationService';

export default function LocationCascadeSelect({ value, onChange, required = false }) {
  const [districts, setDistricts] = useState([]);
  const [towns, setTowns] = useState([]);
  const [wards, setWards] = useState([]);

  useEffect(() => {
    locationService.getDistricts().then(setDistricts).catch(() => {});
  }, []);

  useEffect(() => {
    if (!value.districtId) {
      setTowns([]);
      setWards([]);
      return;
    }
    locationService.getTowns(value.districtId).then(setTowns).catch(() => {});
  }, [value.districtId]);

  useEffect(() => {
    if (!value.townId) {
      setWards([]);
      return;
    }
    locationService.getWards(value.townId).then(setWards).catch(() => {});
  }, [value.townId]);

  return (
    <div className="row g-3">
      <div className="col-md-4">
        <label className="form-label fw-medium">District</label>
        <select
          className="form-select"
          value={value.districtId || ''}
          required={required}
          onChange={(e) => onChange({ districtId: e.target.value, townId: '', wardId: '' })}
        >
          <option value="">Select District</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>
      <div className="col-md-4">
        <label className="form-label fw-medium">Town / Municipality</label>
        <select
          className="form-select"
          value={value.townId || ''}
          disabled={!value.districtId}
          required={required}
          onChange={(e) => onChange({ ...value, townId: e.target.value, wardId: '' })}
        >
          <option value="">Select Town</option>
          {towns.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>
      <div className="col-md-4">
        <label className="form-label fw-medium">Ward</label>
        <select
          className="form-select"
          value={value.wardId || ''}
          disabled={!value.townId}
          required={required}
          onChange={(e) => onChange({ ...value, wardId: e.target.value })}
        >
          <option value="">Select Ward</option>
          {wards.map((w) => (
            <option key={w.id} value={w.id}>Ward {w.wardNumber} — {w.wardName}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
