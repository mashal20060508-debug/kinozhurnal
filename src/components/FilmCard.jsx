import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { formatDate, formatRating, ratingTone } from '@/lib/films.js'

const RATING_BADGE = {
  low: 'bg-coral text-on-coral',
  mid: 'bg-yellow text-on-color',
  high: 'bg-teal text-on-color',
}

export default function FilmCard({ film, onEdit, onDelete }) {
  return (
    <li className="py-4 transition-colors hover:bg-card">
      <Card className="rounded-none border-0 bg-transparent shadow-none">
        <CardHeader className="flex flex-row items-start justify-between gap-3 space-y-0 p-0 pb-0">
          <div className="min-w-0">
            <CardTitle className="text-lg font-medium tracking-[-0.01em]">
              <h2 className="break-words">
                {film.title}
                {film.year ? <span className="font-normal text-muted-foreground"> ({film.year})</span> : null}
              </h2>
            </CardTitle>
            <CardDescription className="mt-1 text-[13px]">
              Просмотр: {formatDate(film.watchedAt) || '—'}
            </CardDescription>
          </div>
          <Badge
            className={`shrink-0 tabular-nums ${RATING_BADGE[ratingTone(film.rating)]}`}
            title="Оценка"
          >
            {formatRating(film.rating)}
          </Badge>
        </CardHeader>

        {film.note && (
          <CardContent className="p-0 pt-2">
            <p className="line-clamp-2 text-base">{film.note}</p>
          </CardContent>
        )}

        <CardFooter className="-ml-4 gap-2 p-0 pt-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-muted-foreground hover:text-foreground"
            onClick={() => onEdit(film)}
          >
            Изменить
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => onDelete(film)}
          >
            Удалить
          </Button>
        </CardFooter>
      </Card>
    </li>
  )
}
