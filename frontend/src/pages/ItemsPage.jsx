// Основной экран CRUD-записей: форма редактирования и таблица содержимого.
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
// Первая таблица использует классический компонентный подход Material UI.
import TableRow from '@mui/material/TableRow'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import Button from '../components/Button'
import ErrorMessage from '../components/ErrorMessage'
import Field from '../components/Field'
import Select from '../components/Select'
import Spinner from '../components/Spinner'
import { MODE_LABELS, STATUS_LABELS, UNITS, daysText, unitLabel } from '../constants'
import { createItem, deleteItem, fetchItems, updateItem } from '../store/itemsSlice'
import { fetchProducts } from '../store/productsSlice'
import {
  selectDeletingId,
  selectIsLoading,
  selectItems,
  selectItemsActionError,
  selectItemsError,
  selectItemsMode,
  selectItemsStatus,
  selectIsCreating,
  selectIsUpdating,
  selectProductOptions,
  selectProductsError,
  selectProductsStatus,
  selectSelectedItem,
} from '../store/selectors'

function localDate(offsetDays = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function emptyForm() {
  return {
    productId: '',
    quantity: '1',
    unit: 'PCS',
    expiryDate: localDate(7),
    comment: '',
  }
}

// toPayload() преобразует значения controlled-формы в типы, ожидаемые DTO backend.
function toPayload(form) {
  return {
    productId: Number(form.productId),
    quantity: Number(form.quantity),
    unit: form.unit,
    expiryDate: form.expiryDate,
    comment: form.comment.trim() ? form.comment.trim() : null,
  }
}

function rowClass(item, selected) {
  const classes = []
  if (item.status === 'EXPIRED') {
    classes.push('expired')
  } else if (item.status === 'EXPIRING_SOON') {
    classes.push('soon')
  }
  if (selected) {
    classes.push('selected')
  }
  return classes.join(' ') || undefined
}

export default function ItemsPage() {
  const dispatch = useDispatch()
  const items = useSelector(selectItems)
  const mode = useSelector(selectItemsMode)
  const itemsStatus = useSelector(selectItemsStatus)
  const itemsError = useSelector(selectItemsError)
  const actionError = useSelector(selectItemsActionError)
  const productsStatus = useSelector(selectProductsStatus)
  const productsError = useSelector(selectProductsError)
  const productOptions = useSelector(selectProductOptions)
  const deletingId = useSelector(selectDeletingId)
  const isCreating = useSelector(selectIsCreating)
  const isUpdating = useSelector(selectIsUpdating)
  const isLoading = useSelector(selectIsLoading)
  const [selectedId, setSelectedId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const selectedItem = useSelector((state) => selectSelectedItem(state, selectedId))

  const productId = form.productId || productOptions[0]?.value || ''
  const quantityValid = Number(form.quantity) >= 1 && Number(form.quantity) <= 1000
  const deletePending = deletingId != null

  // При первом входе на страницу загружаются обе таблицы только если они ещё не запрашивались.
  useEffect(() => {
    if (itemsStatus === 'idle') {
      dispatch(fetchItems())
    }
    if (productsStatus === 'idle') {
      dispatch(fetchProducts())
    }
  }, [dispatch, itemsStatus, productsStatus])

  function changeField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  // Клик по строке копирует DTO в форму, превращая таблицу в интерфейс редактирования.
  function selectRow(item) {
    setSelectedId(item.id)
    setForm({
      productId: String(item.productId),
      quantity: String(item.quantity),
      unit: item.unit,
      expiryDate: item.expiryDate,
      comment: item.comment || '',
    })
  }

  // action возвращает fulfilled/rejected и позволяет сразу обновить таблицу после POST-запроса.
  async function onAdd() {
    const action = await dispatch(createItem(toPayload({ ...form, productId })))
    if (createItem.fulfilled.match(action)) {
      setSelectedId(action.payload.id)
      dispatch(fetchItems(mode))
    }
  }

  // Обновление передаёт id записи отдельным полем и остальные данные в теле PUT-запроса.
  async function onUpdate() {
    if (selectedId == null) {
      return
    }
    const action = await dispatch(updateItem({
      id: selectedId,
      body: toPayload({ ...form, productId }),
    }))
    if (updateItem.fulfilled.match(action)) {
      dispatch(fetchItems(mode))
    }
  }

  async function onDelete() {
    if (selectedId == null) {
      return
    }
    const action = await dispatch(deleteItem(selectedId))
    if (deleteItem.fulfilled.match(action)) {
      setSelectedId(null)
      setForm(emptyForm())
    }
  }

  function showMode(nextMode) {
    setSelectedId(null)
    dispatch(fetchItems(nextMode))
  }

  let itemsBody
  if (itemsStatus === 'failed') {
    itemsBody = <ErrorMessage message={itemsError || 'Не удалось загрузить содержимое'} />
  } else if (itemsStatus === 'succeeded') {
    itemsBody = (
      <>
        <ErrorMessage message={actionError} />
        <TableContainer>
          <Table className="selectable" size="small">
            <TableHead>
              <TableRow>
                <TableCell>Продукт</TableCell>
                <TableCell>Категория</TableCell>
                <TableCell>Холодильник</TableCell>
                <TableCell>Количество</TableCell>
                <TableCell>Годен до</TableCell>
                <TableCell>Осталось</TableCell>
                <TableCell>Статус</TableCell>
                <TableCell>Комментарий</TableCell>
                <TableCell>Добавил</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9}>Ничего нет</TableCell>
                </TableRow>
              ) : items.map((item) => (
                <TableRow
                  key={item.id}
                  className={rowClass(item, selectedItem?.id === item.id)}
                  onClick={() => selectRow(item)}
                >
                  <TableCell>{item.productName}</TableCell>
                  <TableCell>{item.categoryName}</TableCell>
                  <TableCell>{item.fridgeName}</TableCell>
                  <TableCell>{item.quantity} {unitLabel(item.unit)}</TableCell>
                  <TableCell>{item.expiryDate}</TableCell>
                  <TableCell>{daysText(item.daysLeft)}</TableCell>
                  <TableCell>{STATUS_LABELS[item.status] ?? item.status}</TableCell>
                  <TableCell>{item.comment || ''}</TableCell>
                  <TableCell>{item.addedByFullName}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </>
    )
  } else {
    itemsBody = (
      <div className="spinner-wrap">
        <Spinner size="page" />
      </div>
    )
  }

  return (
    <Box>
      <Typography variant="h5" component="h1" sx={{ mb: 2, fontWeight: 800, color: 'text.primary' }}>
        Содержимое холодильника
      </Typography>

      {itemsStatus === 'succeeded' && productsStatus === 'failed' ? (
        <ErrorMessage message={productsError || 'Не удалось загрузить продукты'} />
      ) : null}

      <Paper
        component="form"
        className="form"
        elevation={0}
        onSubmit={(event) => event.preventDefault()}
        sx={{ p: 2.5, mb: 2, border: '1px solid', borderColor: 'rgba(25,118,163,.14)', boxShadow: '0 10px 28px rgba(21,90,120,.08)' }}
      >
        <Select
          label="Продукт"
          name="productId"
          value={productId}
          onChange={changeField}
          options={productOptions}
        />
        <Field
          label="Количество"
          name="quantity"
          type="number"
          min="1"
          max="1000"
          value={form.quantity}
          onChange={changeField}
        />
        <Select
          label="Единица"
          name="unit"
          value={form.unit}
          onChange={changeField}
          options={UNITS}
        />
        <Field
          label="Годен до"
          name="expiryDate"
          type="date"
          value={form.expiryDate}
          onChange={changeField}
        />
        <Field
          className="comment"
          label="Комментарий"
          name="comment"
          value={form.comment}
          onChange={changeField}
        />
        <div className="actions">
          <Button
            onClick={onAdd}
            loading={isCreating}
            disabled={isLoading || isUpdating || deletePending || !productId || !form.expiryDate || !quantityValid}
          >
            Добавить
          </Button>
          <Button
            onClick={onUpdate}
            loading={isUpdating}
            disabled={isLoading || isCreating || deletePending || selectedId == null || !quantityValid}
          >
            Обновить
          </Button>
          <Button onClick={onDelete} disabled={isLoading || selectedId == null} loading={deletePending}>
            Удалить
          </Button>
        </div>
      </Paper>

      <Box className="filters" sx={{ p: 1.25, borderRadius: 2, backgroundColor: 'rgba(255,255,255,.72)' }}>
        <Button onClick={() => showMode('all')} disabled={itemsStatus === 'loading' || deletePending}>
          Всё содержимое
        </Button>
        <Button onClick={() => showMode('expiring')} disabled={itemsStatus === 'loading' || deletePending}>
          Скоро истекает
        </Button>
        <Button onClick={() => showMode('expired')} disabled={itemsStatus === 'loading' || deletePending}>
          Просрочено
        </Button>
        <span className="hint">Показано: {MODE_LABELS[mode]}</span>
      </Box>

      {itemsBody}
    </Box>
  )
}
