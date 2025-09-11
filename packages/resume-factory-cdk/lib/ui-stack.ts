import * as s3 from 'aws-cdk-lib/aws-s3';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import * as cdk from 'aws-cdk-lib';
import * as path from 'path';

export class VueAppStack extends cdk.Stack {
    constructor(scope: cdk.App, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        const websiteBucket = new s3.Bucket(this, 'WebsiteBucket', {
            websiteIndexDocument: 'index.html',
            websiteErrorDocument: 'index.html',
            publicReadAccess: true, // For public access to your website
            removalPolicy: cdk.RemovalPolicy.DESTROY, // For easy cleanup during development
        });

        // Deploy the built Vue.js app to the S3 bucket
        new s3deploy.BucketDeployment(this, 'DeployWebsite', {
            sources: [s3deploy.Source.asset(path.join(__dirname, '../../resume-factory-ui/dist'))], // Adjust path to your Vue.js build output
            destinationBucket: websiteBucket,
            // Optional: Add cache control headers
            cacheControl: [s3deploy.CacheControl.fromString('max-age=31536000,public,immutable')],
        });

        // Output the S3 website URL
        new cdk.CfnOutput(this, 'WebsiteURL', {
            value: websiteBucket.bucketWebsiteUrl,
        });
    }
}