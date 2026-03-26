import Select from "react-select";

export default function FilterBar({ filterOptions, filters, onFilterChange, onReset }) {
  if (!filterOptions) return null;

  const makeOptions = (arr, label) => {
    const opts = [{ value: "All", label: `All ${label}` }];
    arr?.forEach((v) => opts.push({ value: String(v), label: String(v) }));
    return opts;
  };

  const handleChange = (key) => (option) => {
    onFilterChange(key, option?.value || "All");
  };

  const currentValue = (key, options) => {
    const val = filters[key];
    if (!val || val === "All") return options[0];
    return options.find((o) => o.value === val) || options[0];
  };

  const typeOpts = makeOptions(filterOptions.types, "Types");
  const ratingOpts = makeOptions(filterOptions.ratings, "Ratings");
  const yearOpts = makeOptions(filterOptions.years, "Years");
  const countryOpts = makeOptions(filterOptions.countries, "Countries");
  const genreOpts = makeOptions(filterOptions.genres, "Genres");

  return (
    <div className="filter-bar">
      <label>Filters:</label>

      <div className="filter-select-wrapper">
        <Select
          classNamePrefix="filter-select"
          options={typeOpts}
          value={currentValue("type", typeOpts)}
          onChange={handleChange("type")}
          isSearchable={false}
          menuPlacement="auto"
        />
      </div>

      <div className="filter-select-wrapper">
        <Select
          classNamePrefix="filter-select"
          options={ratingOpts}
          value={currentValue("rating", ratingOpts)}
          onChange={handleChange("rating")}
          isSearchable
          menuPlacement="auto"
        />
      </div>

      <div className="filter-select-wrapper">
        <Select
          classNamePrefix="filter-select"
          options={yearOpts}
          value={currentValue("year", yearOpts)}
          onChange={handleChange("year")}
          isSearchable
          menuPlacement="auto"
        />
      </div>

      <div className="filter-select-wrapper">
        <Select
          classNamePrefix="filter-select"
          options={countryOpts}
          value={currentValue("country", countryOpts)}
          onChange={handleChange("country")}
          isSearchable
          menuPlacement="auto"
        />
      </div>

      <div className="filter-select-wrapper">
        <Select
          classNamePrefix="filter-select"
          options={genreOpts}
          value={currentValue("genre", genreOpts)}
          onChange={handleChange("genre")}
          isSearchable
          menuPlacement="auto"
        />
      </div>

      <button className="reset-btn" onClick={onReset}>
        Reset All
      </button>
    </div>
  );
}
