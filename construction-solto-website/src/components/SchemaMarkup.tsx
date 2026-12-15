import { Helmet } from 'react-helmet-async';

interface SchemaMarkupProps {
    schemas: object[];
}

function SchemaMarkup({ schemas = [] }: SchemaMarkupProps) {
    return (
        <Helmet>
            {schemas.map((schema, index) => (
                <script key={index} type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            ))}
        </Helmet>
    );
}

export default SchemaMarkup;