import PillLabel from "../../../shared/components/PillLabel";
import SlidingCap from "../../../shared/components/SlidingCap";
import { useSlidingCap } from "../../../shared/hooks/useSlidingCap";
import styles from "./TimelineFilters.module.css";

type Props<T extends string> = {
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
};

// Toggle buttons in a glass capsule, with the navbar's sliding pill behind the pressed one.
const TimelineFilters = <T extends string>({ options, value, onChange }: Props<T>) => {
  const { capRef, itemRef } = useSlidingCap(value);

  return (
    <div className={styles.capsule}>
      <SlidingCap ref={capRef} />
      {/* role="list": Safari drops list semantics from a list without bullets. */}
      <ul className={styles.list} role="list" aria-label="Show">
        {options.map(({ id, label }) => (
          <li key={id}>
            <button
              ref={itemRef(id)}
              type="button"
              className={styles.button}
              aria-pressed={id === value}
              onClick={() => onChange(id)}
            >
              <PillLabel text={label} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default TimelineFilters;
