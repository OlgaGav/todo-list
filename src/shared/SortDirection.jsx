function SortDirection({ sortDirection, onSortDirectionChange }) {
  return (
    <div>
      <label htmlFor="sortDirection"> Sort Direction</label>
      <select
        id="sortDirection"
        value={sortDirection}
        onChange={(event) => onSortDirectionChange(event.target.value)}
      >
        <option value="desc">Descending</option>
        <option value="asc">Ascending</option>
      </select>
    </div>
  );
}

export default SortDirection;
