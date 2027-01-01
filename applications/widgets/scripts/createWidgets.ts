import { randomUUID } from 'node:crypto';
import { parseArgs } from 'node:util';
import type { ApplicationScript } from '@voyzu/runtime/contracts/scripts';
import { getPool } from '@voyzu/toolkit/db';
import { InputValidationError } from '@voyzu/toolkit/errors';
import { batchCreateWidgets } from '../modules/widgets/server/lib/widget.service';

export const run: ApplicationScript['run'] = async (context) => {
  // Read parameters, defaulting to 100 blue widgets.
  const { values } = parseArgs({
    args: context.args,
    options: {
      numberOfWidgets: { type: 'string' },
      colour: { type: 'string' },
    },
  });

  const numberOfWidgets = Number(values.numberOfWidgets ?? '100');
  const colour = values.colour ?? 'blue';

  if (!Number.isSafeInteger(numberOfWidgets) || numberOfWidgets < 1) {
    throw new InputValidationError('numberOfWidgets must be a positive integer.');
  }
  if (!colour.trim() || colour.length > 255) {
    throw new InputValidationError('colour must contain between 1 and 255 characters.');
  }

  // Generate sample widgets with unique business codes.
  const widgets = Array.from({ length: numberOfWidgets }, (_, i) => ({
    code: `SAMPLE_${randomUUID().toUpperCase()}`,
    name: `Sample widget ${i + 1}`,
    colour,
    price: 10,
  }));

  try {
    // Reuse the application's existing business logic.
    await batchCreateWidgets(widgets);

    console.log(`Created ${numberOfWidgets} ${colour} sample widgets.`);
  } finally {
    await getPool().end();
  }
};
