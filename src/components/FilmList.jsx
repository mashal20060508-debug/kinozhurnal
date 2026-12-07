import FilmCard from './FilmCard.jsx'

export default function FilmList({ films, onEdit, onDelete }) {
  return (
    <ul className="m-0 list-none divide-y divide-border p-0">
      {films.map((film) => (
        <FilmCard key={film.id} film={film} onEdit={onEdit} onDelete={onDelete} />
      ))}
    </ul>
  )
}
