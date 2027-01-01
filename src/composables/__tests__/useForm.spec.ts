import { describe, expect, it, vi } from 'vitest'
import { ServiceError } from '@/services'
import { required } from '@/utils/validators'
import { useForm } from '../useForm'

const setup = (onSubmit = vi.fn(async () => {})) => ({
  onSubmit,
  form: useForm({ initial: { name: '' }, rules: { name: [required('Required')] }, onSubmit }),
})

describe('useForm', () => {
  it('shows errors on submit, then clears them as the value is fixed', async () => {
    const { form, onSubmit } = setup()
    expect(form.errors.value.name).toBeUndefined()
    await form.submit(new Event('submit'))
    expect(form.errors.value.name).toBe('Required')
    expect(onSubmit).not.toHaveBeenCalled()
    form.values.name = 'Dara'
    expect(form.errors.value.name).toBeUndefined()
  })

  it('submits valid values', async () => {
    const { form, onSubmit } = setup()
    form.values.name = 'Dara'
    await form.submit(new Event('submit'))
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Dara' })
  })

  it('shows expected errors but not internal details', async () => {
    const onSubmit = vi.fn().mockRejectedValueOnce(new ServiceError('Email taken'))
    onSubmit.mockRejectedValueOnce(new Error('stack trace'))
    const { form } = setup(onSubmit)
    form.values.name = 'Dara'
    await form.submit(new Event('submit'))
    expect(form.submitError.value).toBe('Email taken')
    await form.submit(new Event('submit'))
    expect(form.submitError.value).toBe('Something went wrong. Please try again.')
    expect(form.isSubmitting.value).toBe(false)
  })
})
