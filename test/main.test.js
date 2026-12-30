import copyTextToClipboard from '../src/main';

it('should handle document not available', () => {
  const text = 'Hello, world!';
  const mockCb = jest.fn();
  // Create a spy to replace the document object
  const documentSpy = jest.spyOn(global, 'document', 'get');
  documentSpy.mockImplementation(() => undefined);
  copyTextToClipboard(text, mockCb);
  expect(mockCb).not.toHaveBeenCalled();
  // Restore the original document object
  documentSpy.mockRestore();
});

it('should keep the textarea out of the page', () => {
  let style;
  document.execCommand = jest.fn(() => {
    const { position, top, left } = document.querySelector('textarea').style;
    style = { position, top, left };
    return true;
  });

  copyTextToClipboard('Hello, world!');

  expect(style).toEqual({ position: 'fixed', top: '0px', left: '-9999px' });
});

test('copyTextToClipboard should copy the text to the clipboard and return true', () => {
  const text = 'Hello, world!';
  const copied = jest.fn();
  document.execCommand = jest.fn(() => true);
  const cb = isCopy => {
    copied(isCopy);
    expect(isCopy).toBe(true);
  };

  copyTextToClipboard(text, cb);

  expect(copied).toHaveBeenCalledWith(true);
});

test('copyTextToClipboard should not copy the text to the clipboard and return false', () => {
  const text = 'Hello, world!';
  const copied = jest.fn();
  const cb = isCopy => {
    copied(isCopy);
    expect(isCopy).toBe(false);
  };

  // Simulating an error during `document.execCommand('copy')`
  document.execCommand = jest.fn(() => {
    throw new Error('Copy failed');
  });

  copyTextToClipboard(text, cb);

  expect(copied).toHaveBeenCalledWith(false);
});


it('should copy text to clipboard', () => {
  let mockCb = jest.fn();
  const text = 'Hello, world!';
  const mockRange = {
    commonAncestorContainer: 'mockContainer',
    startContainer: 'mockContainer',
    endContainer: 'mockContainer',
    startOffset: 0,
    endOffset: 0,
  };

  document.execCommand = jest.fn(() => true);
  document.getSelection = jest.fn(() => ({
    rangeCount: 1,
    getRangeAt: jest.fn(() => mockRange),
    removeAllRanges: jest.fn(),
    addRange: jest.fn(),
  }));
  document.createElement = jest.fn(() => ({
    value: '',
    setAttribute: jest.fn(),
    select: jest.fn(),
  }));
  document.body.appendChild = jest.fn();
  document.body.removeChild = jest.fn();

  copyTextToClipboard(text, mockCb);

  expect(document.createElement).toHaveBeenCalledWith('textarea');
  expect(document.body.appendChild).toHaveBeenCalled();
  expect(document.execCommand).toHaveBeenCalledWith('copy');
  expect(document.body.removeChild).toHaveBeenCalled();
  expect(mockCb).toHaveBeenCalledWith(true);
});
