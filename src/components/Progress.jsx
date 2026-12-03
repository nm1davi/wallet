import "./ui.css";


export default function Progress({ ratio, tone }) {
    return (
        <div
            className={`bar ${tone}`}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.min(100, Math.round(ratio * 100))}
        >
            <span style={{ width: `${Math.min(100, ratio * 100)}%` }} />
        </div>
    );
}
