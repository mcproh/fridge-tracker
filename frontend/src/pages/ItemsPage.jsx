// Основной экран CRUD-записей: форма редактирования и таблица содержимого.
import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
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
        <table className="selectable">
          <thead>
            <tr>
              <th>Продукт</th>
              <th>Категория</th>
              <th>Холодильник</th>
              <th>Количество</th>
              <th>Годен до</th>
              <th>Осталось</th>
              <th>Статус</th>
              <th>Комментарий</th>
              <th>Добавил</th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={9}>Ничего нет</td>
              </tr>
            ) : items.map((item) => (
              <tr
                key={item.id}
                className={rowClass(item, selectedItem?.id === item.id)}
                onClick={() => selectRow(item)}
              >
                <td>{item.productName}</td>
                <td>{item.categoryName}</td>
                <td>{item.fridgeName}</td>
                <td>{item.quantity} {unitLabel(item.unit)}</td>
                <td>{item.expiryDate}</td>
                <td>{daysText(item.daysLeft)}</td>
                <td>{STATUS_LABELS[item.status] ?? item.status}</td>
                <td>{item.comment || ''}</td>
                <td>{item.addedByFullName}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
    <>
      <h1>Содержимое холодильника</h1>

      {itemsStatus === 'succeeded' && productsStatus === 'failed' ? (
        <ErrorMessage message={productsError || 'Не удалось загрузить продукты'} />
      ) : null}

      <form className="form" onSubmit={(event) => event.preventDefault()}>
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
            disabled={isLoading || deletePending || !productId || !form.expiryDate || !quantityValid}
          >
            Добавить
          </Button>
          <Button
            onClick={onUpdate}
            disabled={isLoading || deletePending || selectedId == null || !quantityValid}
          >
            Обновить
          </Button>
          <Button onClick={onDelete} disabled={isLoading || selectedId == null} loading={deletePending}>
            Удалить
          </Button>
        </div>
      </form>

      <div className="filters">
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
      </div>

      {itemsBody}
    </>
  )
}
