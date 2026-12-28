export function SignupForm({ id }: { id: string }) {
  return (
    <form className="signup" method="post" action="/api/signup">
      <p className="signup-offer" id={`${id}-offer`}>
        Get the free 1-page EM AI Prompt Cheat Sheet + 5 tools every Tuesday.
      </p>
      <label htmlFor={`${id}-email`}>Email</label>
      <input
        id={`${id}-email`}
        name="email"
        type="email"
        required
        autoComplete="email"
        maxLength={254}
        placeholder="you@agency.gov"
        aria-describedby={`${id}-offer ${id}-note`}
      />
      <button type="submit">Get the cheat sheet</button>
      <p className="help" id={`${id}-note`}>
        The sheet is on the next page. Stored on this site. If a mailing list is connected, the address is added
        there too. No account.
      </p>
      <input className="hp" tabIndex={-1} autoComplete="off" name="website" aria-hidden="true" defaultValue="" />
    </form>
  );
}
