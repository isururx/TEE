function InputField({ label, type = "text", placeholder, value, onChange, error }) {
  return (
    <div className="form-group" style={{ marginBottom: 0 }}>
      <label className="form-label">{label}</label>
      <input
        type={type}
        className={`input-primary ${error ? "input-invalid" : ""}`}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
      />
      {error && <span className="form-error">{error}</span>}
    </div>
  );
}

export default function RegistrationFields({ form, errors, update }) {
  return (
    <>
      <div className="grid-2">
        <InputField label="Username" placeholder="Enter your username" value={form.username} onChange={update("username")} error={errors.username} />
        <InputField label="Email" type="email" placeholder="Enter your email" value={form.email} onChange={update("email")} error={errors.email} />
      </div>
      <div className="grid-2">
        <InputField label="First name" placeholder="Enter first name" value={form.firstName} onChange={update("firstName")} error={errors.firstName} />
        <InputField label="Last Name" placeholder="Enter last name" value={form.lastName} onChange={update("lastName")} error={errors.lastName} />
      </div>
      <InputField label="NIC" placeholder="Enter NIC number" value={form.nic} onChange={update("nic")} error={errors.nic} />
      <InputField label="Address" placeholder="Enter your address" value={form.address} onChange={update("address")} error={errors.address} />
      <div className="grid-2">
        <InputField label="Date of birthday" type="date" value={form.dob} onChange={update("dob")} error={errors.dob} />
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Role</label>
          <select className="input-primary" value={form.role} onChange={update("role")}>
            <option value="Worker">Worker</option>
            <option value="Supervisor">Supervisor</option>
            <option value="Manager">Manager</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
      </div>
      <div className="grid-2">
        <InputField label="Phone Number" type="tel" placeholder="Enter phone number" value={form.phone1} onChange={update("phone1")} error={errors.phone1} />
        <InputField label="Phone number 2" type="tel" placeholder="Optional" value={form.phone2} onChange={update("phone2")} error={errors.phone2} />
      </div>
      <div className="grid-2">
        <InputField label="Password" type="password" placeholder="••••••••" value={form.password} onChange={update("password")} error={errors.password} />
        <InputField label="Repeat Password" type="password" placeholder="••••••••" value={form.repeatPassword} onChange={update("repeatPassword")} error={errors.repeatPassword} />
      </div>
    </>
  );
}
