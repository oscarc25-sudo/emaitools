export function SignupForm({ id }: { id: string }) {
  return (
    <form className="signup" method="post" action="/api/signup">
      <label htmlFor={`${id}-email`}>Email for occasional notes</label>
      <input
        id={`${id}-email`}
        name="email"
        type="email"
        required
        autoComplete="email"
        maxLength={254}
        placeholder="you@agency.gov"
      />
      <button type="submit">Sign up</button>
      <p className="help">
        Stored on this site. If a mailing list is connected, the address is added there too. No account.
      </p>
      <input className="hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" defaultValue="" />
    </form>
  );
}
