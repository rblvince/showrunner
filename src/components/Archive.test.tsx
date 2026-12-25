import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Archive } from './Archive'

const hits = {
  query: 'a lie at dinner',
  hits: [
    { document_id: 7, kind: 'scene', title: 'The Long Table', section: 'Scene 3', text: 'Nobody touches the bread.', similarity: 0.8312 },
  ],
}

function fakeMoviola(reply: Response | Error) {
  const fetchMock = vi.fn(async () => {
    if (reply instanceof Error) throw reply
    return reply
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('Archive', () => {
  it('searches Moviola and lists the scenes it finds', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeMoviola(new Response(JSON.stringify(hits)))
    render(<Archive />)
    await user.type(screen.getByRole('searchbox', { name: 'Search the archive' }), 'a lie at dinner')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    expect(await screen.findByRole('heading', { name: 'The Long Table' })).toBeInTheDocument()
    expect(screen.getByText('Nobody touches the bread.')).toBeInTheDocument()
    expect(screen.getByText('Scene 3, 83% match')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith('/moviola/search?q=a+lie+at+dinner&k=8')
  })

  it('says so when nothing matches', async () => {
    const user = userEvent.setup()
    fakeMoviola(new Response(JSON.stringify({ query: 'x', hits: [] })))
    render(<Archive />)
    await user.type(screen.getByRole('searchbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    expect(await screen.findByText('No scene in the archive comes close. Try other words.')).toBeInTheDocument()
  })

  it('says how to start Moviola when it is down', async () => {
    const user = userEvent.setup()
    fakeMoviola(new TypeError('down'))
    render(<Archive />)
    await user.type(screen.getByRole('searchbox'), 'x')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Moviola is not answering')
  })

  it('does not search for blank words', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeMoviola(new Response('{}'))
    render(<Archive />)
    await user.type(screen.getByRole('searchbox'), '   ')
    await user.click(screen.getByRole('button', { name: 'Search' }))
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
