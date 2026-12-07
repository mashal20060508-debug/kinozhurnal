import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty'

export default function EmptyState({ onCreate }) {
  return (
    <Empty className="rounded-[28px] border-0 bg-yellow px-6 py-12">
      <EmptyHeader>
        <EmptyTitle className="text-xl font-medium text-on-color">Дневник пока пуст</EmptyTitle>
        <EmptyDescription className="max-w-sm text-sm text-on-color/80">
          Запишите первый фильм: название, год, оценку и короткое впечатление. Запись сохранится в этом
          браузере.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          type="button"
          className="bg-on-color text-white hover:bg-on-color/90"
          onClick={onCreate}
        >
          Добавить первый фильм
        </Button>
      </EmptyContent>
    </Empty>
  )
}
