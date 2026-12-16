// Экран справочника продуктов: вторая таблица использует библиотеку TanStack Table.
// Кастомные columns и sortingFeature демонстрируют программное управление таблицей через state.
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  constructSortFn,
  createColumnHelper,
  createSortedRowModel,
  rowSortingFeature,
  tableFeatures,
  useTable,
} from '@tanstack/react-table'
import Button from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Field from '../components/Field'
import Select from '../components/Select'
import Spinner from '../components/Spinner'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import { fetchProducts } from '../store/productsSlice'
import {
  selectCategoryOptions,
  selectFilteredProducts,
  selectFridgeOptions,
  selectProductsError,
  selectProductsStatus,
} from '../store/selectors'

const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
})

const sortRu = constructSortFn({
  resolveDataValue: (value) => (value == null ? '' : String(value)),
  sort: (a, b) => a.localeCompare(b, 'ru', { numeric: true }),
})

const columnHelper = createColumnHelper()

const columns = columnHelper.columns([
  columnHelper.accessor('name', { header: 'Название', sortFn: sortRu }),
  columnHelper.accessor('brand', {
    header: 'Бренд',
    sortFn: sortRu,
    cell: (info) => info.getValue() || '',
  }),
  columnHelper.accessor('categoryName', { header: 'Категория', sortFn: sortRu }),
  columnHelper.accessor('fridgeName', { header: 'Холодильник', sortFn: sortRu }),
])

export default function ProductsPage() {
  const dispatch = useDispatch()
  const status = useSelector(selectProductsStatus)
  const error = useSelector(selectProductsError)
  const fridgeOptions = useSelector(selectFridgeOptions)
  const categoryOptions = useSelector(selectCategoryOptions)
  const [query, setQuery] = useState('')
  const [fridgeName, setFridgeName] = useState('')
  const [categoryName, setCategoryName] = useState('')
  const [sorting, setSorting] = useState([])
  const products = useSelector((state) =>
    selectFilteredProducts(state, query, fridgeName, categoryName))

  // Данные загружаются один раз при первом открытии страницы, если Redux ещё в состоянии idle.
  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchProducts())
    }
  }, [dispatch, status])

  // useTable управляет строками и сортировкой; фильтрация уже выполнена через Redux-селектор.
  const table = useTable({
    features,
    columns,
    data: products,
    getRowId: (row) => String(row.id),
    state: { sorting },
    onSortingChange: setSorting,
  })

  let tableBody
  if (status === 'failed') {
    tableBody = <ErrorMessage message={error || 'Не удалось загрузить продукты'} />
  } else if (status === 'succeeded') {
    const rows = table.getRowModel().rows
    tableBody = (
      <table>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                const sorted = header.column.getIsSorted()
                const mark = sorted === 'asc' ? ' ↑' : sorted === 'desc' ? ' ↓' : ''
                return (
                  <th
                    key={header.id}
                    className={header.column.getCanSort() ? 'sortable' : undefined}
                    onClick={header.column.getToggleSortingHandler()}
                  >
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                    {mark}
                  </th>
                )
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>Ничего не найдено</td>
            </tr>
          ) : rows.map((row) => (
            <tr key={row.id}>
              {row.getAllCells().map((cell) => (
                <td key={cell.id}>
                  <table.FlexRender cell={cell} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    )
  } else {
    tableBody = (
      <div className="spinner-wrap">
        <Spinner size="page" />
      </div>
    )
  }

  const filtersEmpty = query === '' && fridgeName === '' && categoryName === ''

  return (
    <Box>
      <Typography variant="h5" component="h1" sx={{ mb: 2, fontWeight: 800, color: 'text.primary' }}>
        Продукты
      </Typography>
      <Paper
        component="form"
        className="form"
        elevation={0}
        onSubmit={(event) => event.preventDefault()}
        sx={{ p: 2.5, mb: 2, border: '1px solid', borderColor: 'rgba(25,118,163,.14)', boxShadow: '0 10px 28px rgba(21,90,120,.08)' }}
      >
        <Field
          label="Поиск"
          name="query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <Select
          label="Холодильник"
          name="fridgeName"
          value={fridgeName}
          onChange={(event) => setFridgeName(event.target.value)}
          options={fridgeOptions}
        />
        <Select
          label="Категория"
          name="categoryName"
          value={categoryName}
          onChange={(event) => setCategoryName(event.target.value)}
          options={categoryOptions}
        />
        <Button
          onClick={() => {
            setQuery('')
            setFridgeName('')
            setCategoryName('')
          }}
          disabled={filtersEmpty}
        >
          Сбросить
        </Button>
        <Button onClick={() => dispatch(fetchProducts())} disabled={status === 'loading'}>
          Обновить
        </Button>
      </Paper>
      {tableBody}
    </Box>
  )
}
