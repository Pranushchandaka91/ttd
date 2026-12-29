/** An error raised in the browser whose message is safe and useful to show as it is. */
export class UserError extends Error {
  readonly title: string
  constructor(message: string, title = 'Something went wrong') {
    super(message)
    this.name = 'UserError'
    this.title = title
  }
}
