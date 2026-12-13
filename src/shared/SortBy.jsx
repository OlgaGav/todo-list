function SortBy({
  sortBy,
  onSortByChange,
}) {
  return (
    <div>
      <label htmlFor="sortBy"> Sort By</label>
      <select
        id="sortBy"
        value={sortBy}
        onChange={(event) => onSortByChange(event.target.value)}
      >
        <option value="createdAt">Created At</option>
        <option value="title">Title</option>
      </select>
    </div>
  );
}

export default SortBy;
