(() => {
    const form = document.getElementById('buyer-form');
    const results = document.getElementById('buyer-results');
    const status = document.getElementById('buyer-status');
    const number = new Intl.NumberFormat('en-UG');
    const money = value => 'UGX ' + number.format(value);
    const field = name => form.elements.namedItem(name);

    function updateRejectLimits() {
        const offered = field('offered').valueAsNumber;
        for (const key of ['a', 'b']) {
            const rejected = field(key + '-rejected');
            rejected.max = Number.isInteger(offered) && offered > 0 ? offered : 10000;
        }
    }

    form.addEventListener('input', () => {
        updateRejectLimits();
        if (!results.hidden) status.textContent = 'Quotes changed. Compare again to update the results.';
        results.hidden = true;
    });

    form.addEventListener('submit', event => {
        event.preventDefault();
        updateRejectLimits();
        if (!form.reportValidity()) return;

        const offered = field('offered').valueAsNumber;
        for (const key of ['a', 'b']) {
            const read = name => field(key + '-' + name).valueAsNumber;
            const accepted = offered - read('rejected');
            const revenue = accepted * read('price');
            const costs = read('cost');
            const days = read('days');
            const values = {
                accepted: number.format(accepted),
                revenue: money(revenue),
                net: money(revenue - costs),
                today: money((days === 0 ? revenue : 0) - costs),
                payment: accepted === 0 ? 'No sale' : days === 0 ? 'On delivery' : 'In ' + days + (days === 1 ? ' day' : ' days')
            };
            const buyer = results.querySelector('[data-buyer="' + key + '"]');
            for (const [name, value] of Object.entries(values)) {
                buyer.querySelector('[data-result="' + name + '"]').textContent = value;
            }
        }
        results.hidden = false;
        status.textContent = 'Comparison updated. The results show what you keep after selling costs and how much cash moves on delivery day.';
    });

    updateRejectLimits();
    form.hidden = false;
})();
