import Icon from "./Icon.jsx";

export default function Sidebar({ onInfo }) {
  return (
    <aside>
      <section className="card">
        <h2>Why posts are in this order</h2>
        <ul className="reasons">
          <li><Icon name="check" />Votes from the community</li>
          <li><Icon name="check" />How recently it was posted</li>
        </ul>
        <h3>Never used</h3>
        <ul className="never">
          <li><Icon name="no" /><s>Your location</s></li>
          <li><Icon name="no" /><s>Your browsing history</s></li>
          <li><Icon name="no" /><s>Ad or interest profiles</s></li>
        </ul>
        <button className="formula" onClick={() => onInfo("ranking")}>
          <span>ƒₓ</span>See the full formula
        </button>
      </section>
      <section className="card rules">
        <h2>Community rules</h2>
        <ol>
          <li>Be civil</li>
          <li>No spam or self-promotion</li>
          <li>Link to original sources</li>
          <li>Report, don't retaliate</li>
        </ol>
      </section>
    </aside>
  );
}
