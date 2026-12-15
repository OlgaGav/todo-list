import { SEARCH_TODO_MAX_LENGTH } from "@/utils/constants";

function FilterInput({ filterTerm, onFilterChange }) {
  return (
    <div>
      <label htmlFor="filterInput">Search todos:</label>
      <input
        id="filterInput"
        type="text"
        value={filterTerm}
        placeholder="Search by title..."
        maxLength={SEARCH_TODO_MAX_LENGTH}
        onChange={(e) => onFilterChange(e.target.value)}
      ></input>
    </div>
  );
}

export default FilterInput;
