import type { Schema, Struct } from '@strapi/strapi';

export interface SharedRedeSocial extends Struct.ComponentSchema {
  collectionName: 'components_shared_rede_social';
  info: {
    displayName: 'Rede social';
  };
  attributes: {
    rede: Schema.Attribute.Enumeration<
      ['instagram', 'facebook', 'youtube', 'whatsapp', 'tiktok', 'spotify']
    > &
      Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedSeo extends Struct.ComponentSchema {
  collectionName: 'components_shared_seo';
  info: {
    displayName: 'SEO';
  };
  attributes: {
    metaDescription: Schema.Attribute.Text &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 160;
      }>;
    metaTitle: Schema.Attribute.String &
      Schema.Attribute.SetMinMaxLength<{
        maxLength: 70;
      }>;
    ogImage: Schema.Attribute.Media<'images'>;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'shared.rede-social': SharedRedeSocial;
      'shared.seo': SharedSeo;
    }
  }
}
